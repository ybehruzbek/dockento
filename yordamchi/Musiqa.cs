// Windows'da ijro etilayotgan qo'shiq: holatini sahifaga beradi va sahifadan kelgan buyruqni bajaradi.
// Ovoz paneli ishlatadigan tizim seansidan foydalaniladi, shuning uchun har bir pleyerga alohida ulanish shart emas.
// .NET SDK yo'qligi sabab GetAwaiter/AsTask ishlamaydi ("Windows" yig'masi to'qnashadi): amallar Status orqali kutiladi.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Security.Cryptography;
using System.Threading;
using System.Web.Script.Serialization;
using Windows.Foundation;
using Windows.Media.Control;
using Windows.Storage.Streams;

internal static class Musiqa
{
    private const int TekshiruvMs = 500;
    private const double SakrashChegarasi = 1.5;
    private const int Base64Chegarasi = 700 * 1024;
    private const ulong RasmManbaChegarasi = 16 * 1024 * 1024;

    private static readonly Queue<Dictionary<string, object>> navbat = new Queue<Dictionary<string, object>>();
    private static readonly AutoResetEvent signal = new AutoResetEvent(false);
    private static readonly Stopwatch soat = Stopwatch.StartNew();

    private static GlobalSystemMediaTransportControlsSessionManager boshqaruvchi;

    // Sahifaga oxirgi yuborilgan holat: faqat o'zgarganda yozish uchun.
    private static bool yuborilgan;
    private static string oldingiKalit;
    private static double oldingiJoy, oldingiVaqt, oldingiTezlik, oldingiDavomi;
    private static bool oldingiIjroda;

    // Rasm kechikib kelishi yoki avval eski qo'shiqniki turishi mumkin, shuning uchun u qayta-qayta o'qiladi.
    private static string qoshiqKaliti;
    private static string rasmId = "";
    private static string yuborilganRasmId = "";
    private static double qoshiqBoshi, rasmOqilgan;

    public static void Boshla()
    {
        Thread oqim = new Thread(Aylan);
        oqim.IsBackground = true;
        oqim.Start();
    }

    /// <summary>stdin oqimidan chaqiriladi; WinRT sekinlashsa ham EOF kuzatuvi to'xtab qolmasligi uchun faqat navbatga qo'yadi.</summary>
    public static void Qabul(Dictionary<string, object> xabar)
    {
        lock (navbat)
        {
            // Musiqa qismi qotib qolsa eskirgan buyruqlar yig'ilib, keyin birdan otilmasin.
            if (navbat.Count >= 8) return;
            navbat.Enqueue(xabar);
        }
        signal.Set();
    }

    private static void Aylan()
    {
        int xatolar = 0;
        while (true)
        {
            // Fon oqimidagi ushlanmagan xato butun dasturni yiqitadi va tezlik ham to'xtaydi.
            try
            {
                Buyruqlar();
                if (!Tekshir()) return;
                xatolar = 0;
            }
            catch (Exception)
            {
                // Seans o'qish paytida yopilishi odatiy hol; faqat ketma-ket xatoda sahifaga "yo'q" deyiladi.
                xatolar++;
                if (xatolar >= 3)
                {
                    boshqaruvchi = null;
                    try { if (!Bosh()) return; }
                    catch (Exception) { }
                }
            }
            // API umuman ishlamaydigan Windows'da har yarim soniyada urinish behuda.
            signal.WaitOne(xatolar >= 3 ? 5000 : TekshiruvMs);
        }
    }

    private static T Kut<T>(IAsyncOperation<T> amal)
    {
        for (int i = 0; i < 150 && amal.Status == AsyncStatus.Started; i++) Thread.Sleep(20);
        if (amal.Status != AsyncStatus.Completed)
        {
            amal.Cancel();
            throw new TimeoutException();
        }
        T natija = amal.GetResults();
        amal.Close();
        return natija;
    }

    private static GlobalSystemMediaTransportControlsSession Seans()
    {
        if (boshqaruvchi == null) boshqaruvchi = Kut(GlobalSystemMediaTransportControlsSessionManager.RequestAsync());
        GlobalSystemMediaTransportControlsSession joriy = boshqaruvchi.GetCurrentSession();
        if (joriy != null) return joriy;
        foreach (GlobalSystemMediaTransportControlsSession s in boshqaruvchi.GetSessions())
            if (s.GetPlaybackInfo().PlaybackStatus == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing) return s;
        return null;
    }

    private static void Buyruqlar()
    {
        while (true)
        {
            Dictionary<string, object> xabar;
            lock (navbat)
            {
                if (navbat.Count == 0) return;
                xabar = navbat.Dequeue();
            }
            try { Bajar(xabar); }
            // Bitta buyruqning xatosi navbatdagisini va holat tekshiruvini to'xtatmasin.
            catch (Exception) { }
        }
    }

    private static void Bajar(Dictionary<string, object> xabar)
    {
        object qiymat;
        if (!xabar.TryGetValue("buyruq", out qiymat)) return;
        string buyruq = qiymat as string;
        if (buyruq != "ijro" && buyruq != "keyingi" && buyruq != "oldingi" && buyruq != "otish") return;

        GlobalSystemMediaTransportControlsSession seans = Seans();
        if (seans == null) return;

        if (buyruq == "ijro")
        {
            // "Almashtir" emas, aniq holat: pleyer sekin javob berib tugma ikki marta bosilsa ham musiqa qayta yonib ketmaydi.
            if (!xabar.TryGetValue("ijroda", out qiymat) || !(qiymat is bool)) return;
            if ((bool)qiymat) Kut(seans.TryPlayAsync());
            else Kut(seans.TryPauseAsync());
        }
        else if (buyruq == "keyingi") Kut(seans.TrySkipNextAsync());
        else if (buyruq == "oldingi") Kut(seans.TrySkipPreviousAsync());
        else
        {
            double joy;
            if (!xabar.TryGetValue("joy", out qiymat) || !Son(qiymat, out joy)) return;
            GlobalSystemMediaTransportControlsSessionTimelineProperties vaqt = seans.GetTimelineProperties();
            double davomi = (vaqt.EndTime - vaqt.StartTime).TotalSeconds;
            joy = Math.Max(0, joy);
            if (davomi > 0) joy = Math.Min(joy, davomi);
            // Juda katta son Int64 dan toshib, teskari tomonga sakratib yubormasin.
            joy = Math.Min(joy, 1000000000);
            Kut(seans.TryChangePlaybackPositionAsync(vaqt.StartTime.Ticks + (long)(joy * TimeSpan.TicksPerSecond)));
        }
    }

    // Matn ko'rinishidagi son qabul qilinmaydi: noto'g'ri xabar pleyerni 0 ga sakratib yubormasin.
    private static bool Son(object qiymat, out double son)
    {
        son = 0;
        if (!(qiymat is int || qiymat is long || qiymat is decimal || qiymat is double)) return false;
        son = Convert.ToDouble(qiymat);
        return !double.IsNaN(son) && !double.IsInfinity(son);
    }

    private static bool Tekshir()
    {
        GlobalSystemMediaTransportControlsSession seans = Seans();
        if (seans == null) return Bosh();

        GlobalSystemMediaTransportControlsSessionMediaProperties malumot = Kut(seans.TryGetMediaPropertiesAsync());
        GlobalSystemMediaTransportControlsSessionPlaybackInfo ijro = seans.GetPlaybackInfo();
        GlobalSystemMediaTransportControlsSessionPlaybackControls tugmalar = ijro.Controls;
        GlobalSystemMediaTransportControlsSessionTimelineProperties vaqt = seans.GetTimelineProperties();

        string nom = Qisqa(malumot.Title);
        string ijrochi = Qisqa(string.IsNullOrEmpty(malumot.Artist) ? malumot.AlbumArtist : malumot.Artist);
        string albom = Qisqa(malumot.AlbumTitle);
        bool ijroda = ijro.PlaybackStatus == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing;
        double? tezlikQiymati = ijro.PlaybackRate;
        double tezlik = tezlikQiymati.HasValue && tezlikQiymati.Value > 0 ? tezlikQiymati.Value : 1.0;
        double davomi = Math.Max(0, (vaqt.EndTime - vaqt.StartTime).TotalSeconds);
        double joy = Math.Max(0, (vaqt.Position - vaqt.StartTime).TotalSeconds);
        if (davomi > 0) joy = Math.Min(joy, davomi);
        // Vaqt chizig'ini bermaydigan ilovada LastUpdatedTime 1601-yil bo'lib keladi.
        double yoshi = vaqt.LastUpdatedTime.Year < 2000 ? 0
            : Math.Max(0, (DateTimeOffset.UtcNow - vaqt.LastUpdatedTime).TotalMilliseconds);

        Rasm(malumot.Thumbnail, seans.SourceAppUserModelId + "\n" + nom + "\n" + ijrochi + "\n" + albom);

        bool otish = tugmalar.IsPlaybackPositionEnabled;
        bool keyingi = tugmalar.IsNextEnabled;
        bool oldinga = tugmalar.IsPreviousEnabled;
        string kalit = string.Join("\n", new string[] { nom, ijrochi, albom, ijroda.ToString(), Math.Round(davomi).ToString(),
            tezlik.ToString(), otish.ToString(), keyingi.ToString(), oldinga.ToString(), rasmId });

        double hozir = soat.Elapsed.TotalSeconds;
        double taxmin = Surilgan(joy, yoshi / 1000, ijroda, tezlik, davomi);
        bool sakradi = Math.Abs(taxmin - Surilgan(oldingiJoy, hozir - oldingiVaqt, oldingiIjroda, oldingiTezlik, oldingiDavomi)) > SakrashChegarasi;
        if (yuborilgan && kalit == oldingiKalit && !sakradi) return true;

        Dictionary<string, object> mumkin = new Dictionary<string, object>();
        mumkin["otish"] = otish;
        mumkin["keyingi"] = keyingi;
        mumkin["oldingi"] = oldinga;

        Dictionary<string, object> holat = new Dictionary<string, object>();
        holat["nom"] = nom;
        holat["ijrochi"] = ijrochi;
        holat["albom"] = albom;
        holat["ijroda"] = ijroda;
        holat["joy"] = Math.Round(joy, 3);
        holat["davomi"] = Math.Round(davomi, 3);
        holat["yoshi"] = (long)yoshi;
        holat["tezlik"] = tezlik;
        holat["mumkin"] = mumkin;
        holat["rasmId"] = rasmId;

        yuborilgan = true;
        oldingiKalit = kalit;
        oldingiJoy = taxmin;
        oldingiVaqt = hozir;
        oldingiIjroda = ijroda;
        oldingiTezlik = tezlik;
        oldingiDavomi = davomi;
        return HolatniYubor(holat);
    }

    // Sahifa joyni o'zi surib boradi; shu hisobdan katta farq bo'lsagina sakrash bo'lgan.
    private static double Surilgan(double joy, double otdi, bool ijroda, double tezlik, double davomi)
    {
        if (ijroda) joy += otdi * tezlik;
        return davomi > 0 ? Math.Min(joy, davomi) : joy;
    }

    private static bool Bosh()
    {
        if (yuborilgan && oldingiKalit == null) return true;
        yuborilgan = true;
        oldingiKalit = null;
        qoshiqKaliti = null;
        return HolatniYubor(null);
    }

    private static bool HolatniYubor(Dictionary<string, object> holat)
    {
        Dictionary<string, object> xabar = new Dictionary<string, object>();
        xabar["tur"] = "musiqa";
        xabar["holat"] = holat;
        return Tezlik.Yubor(new JavaScriptSerializer().Serialize(xabar));
    }

    // Juda uzun nom xabarni Chrome chegarasidan oshirib, portni uzib qo'ymasin.
    private static string Qisqa(string matn)
    {
        if (matn == null) return "";
        if (matn.Length <= 500) return matn;
        return matn.Substring(0, char.IsHighSurrogate(matn[499]) ? 499 : 500);
    }

    private static void Rasm(IRandomAccessStreamReference manba, string qoshiq)
    {
        double hozir = soat.Elapsed.TotalSeconds;
        if (qoshiq != qoshiqKaliti)
        {
            qoshiqKaliti = qoshiq;
            qoshiqBoshi = hozir;
            rasmId = "";
        }
        // Qo'shiq boshida har tekshiruvda, keyin siyrak: rasmni to'xtovsiz o'qib xeshlash behuda ish.
        else if (hozir - rasmOqilgan < (hozir - qoshiqBoshi < 10 ? 0.4 : 5)) return;
        rasmOqilgan = hozir;

        if (manba == null) return;
        byte[] baytlar;
        string turi;
        try { baytlar = Oqi(manba, out turi); }
        // Rasm hali tayyor bo'lmasligi mumkin: nom va boshqaruv usiz ham ishlayversin.
        catch (Exception) { return; }
        if (baytlar == null) return;

        string id;
        using (SHA1 sha = SHA1.Create()) id = BitConverter.ToString(sha.ComputeHash(baytlar), 0, 10).Replace("-", "").ToLowerInvariant();
        rasmId = id;
        if (id == yuborilganRasmId) return;

        Dictionary<string, object> xabar = new Dictionary<string, object>();
        xabar["tur"] = "rasm";
        xabar["id"] = id;
        xabar["rasm"] = Manzil(baytlar, turi);
        // Rasm holatdan oldin ketadi: sahifada rasmId ko'ringanda rasmning o'zi allaqachon bo'ladi.
        if (Tezlik.Yubor(new JavaScriptSerializer().Serialize(xabar))) yuborilganRasmId = id;
    }

    private static byte[] Oqi(IRandomAccessStreamReference manba, out string turi)
    {
        turi = null;
        using (IRandomAccessStreamWithContentType oqim = Kut(manba.OpenReadAsync()))
        {
            ulong hajm = oqim.Size;
            if (hajm == 0 || hajm > RasmManbaChegarasi) return null;
            turi = oqim.ContentType;
            using (DataReader oquvchi = new DataReader(oqim.GetInputStreamAt(0)))
            {
                uint oqildi = Kut<uint>(oquvchi.LoadAsync((uint)hajm));
                if (oqildi != hajm) return null;
                byte[] baytlar = new byte[oqildi];
                oquvchi.ReadBytes(baytlar);
                return baytlar;
            }
        }
    }

    private static string Manzil(byte[] baytlar, string turi)
    {
        // Ilovalar turni har xil (ba'zan bo'sh) beradi, shuning uchun avval bayt boshiga qaraladi.
        if (baytlar.Length > 3 && baytlar[0] == 0xFF && baytlar[1] == 0xD8) turi = "image/jpeg";
        else if (baytlar.Length > 3 && baytlar[0] == 0x89 && baytlar[1] == 0x50) turi = "image/png";
        else if (baytlar.Length > 3 && baytlar[0] == 0x47 && baytlar[1] == 0x49) turi = "image/gif";

        // Sahifa faqat shu turlarni qabul qiladi; boshqasi (masalan, TIFF yoki ICO) JPEG ga aylantiriladi.
        bool rasmTuri = turi == "image/jpeg" || turi == "image/png" || turi == "image/gif" || turi == "image/webp" || turi == "image/bmp";
        if (rasmTuri && (baytlar.Length + 2) / 3 * 4 < Base64Chegarasi)
            return "data:" + turi + ";base64," + Convert.ToBase64String(baytlar);

        try { return "data:image/jpeg;base64," + Convert.ToBase64String(Kichraytir(baytlar)); }
        // Ochib bo'lmaydigan rasm: sahifa o'rnini bo'sh ko'rsatadi.
        catch (Exception) { return null; }
    }

    private static byte[] Kichraytir(byte[] baytlar)
    {
        using (MemoryStream kirish = new MemoryStream(baytlar))
        using (Image asl = Image.FromStream(kirish))
        {
            double nisbat = Math.Min(1.0, 400.0 / Math.Max(asl.Width, asl.Height));
            int eni = Math.Max(1, (int)(asl.Width * nisbat)), boyi = Math.Max(1, (int)(asl.Height * nisbat));
            using (Bitmap kichik = new Bitmap(eni, boyi, PixelFormat.Format24bppRgb))
            {
                using (Graphics chizma = Graphics.FromImage(kichik))
                {
                    chizma.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    chizma.DrawImage(asl, 0, 0, eni, boyi);
                }
                using (MemoryStream chiqish = new MemoryStream())
                {
                    kichik.Save(chiqish, ImageFormat.Jpeg);
                    return chiqish.ToArray();
                }
            }
        }
    }
}
