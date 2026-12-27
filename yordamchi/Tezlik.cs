// Chrome Native Messaging yordamchisi: kengaytmaning o'zi tizim tarmoq hisoblagichlarini o'qiy olmaydi,
// shuning uchun haqiqiy tezlikni shu kichik dastur o'lchab beradi. Ijro etilayotgan qo'shiq: Musiqa.cs.
// Maxfiylik: tashqariga faqat tezlik va qo'shiq ma'lumoti, tugma bosilganda joy (Joy.cs) chiqadi (tarmoq nomi, IP, MAC yo'q, log yo'q).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Net.NetworkInformation;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

internal static class Tezlik
{
    // MIB_IF_ROW2: to'liq tuzilmani ta'riflamaslik uchun faqat kerakli ikki joyi ofset bilan o'qiladi.
    private const int QatorHajmi = 1352;
    private const int IndeksOfseti = 8;
    private const int BayroqOfseti = 1152;

    [DllImport("iphlpapi.dll")]
    private static extern int GetIfEntry2(IntPtr qator);

    private const int ChiqishDastagi = -11;

    [DllImport("kernel32.dll")]
    private static extern IntPtr GetStdHandle(int turi);

    [DllImport("kernel32.dll")]
    private static extern bool WriteFile(IntPtr dastak, byte[] bufer, int soni, out int yozildi, IntPtr ustma);

    private const int KirishChegarasi = 64 * 1024;

    private static readonly object yozishQulfi = new object();
    private static readonly IntPtr chiqish = GetStdHandle(ChiqishDastagi);
    private static readonly Dictionary<string, long[]> oldingi = new Dictionary<string, long[]>();

    private static int Main()
    {
        try
        {
            Thread kirish = new Thread(KirishniKuzat);
            kirish.IsBackground = true;
            kirish.Start();
            Musiqa.Boshla();
            Olchash();
        }
        catch (Exception)
        {
            // stdout protokol uchun band, xato oynasi ham chiqmasin: jim tugaymiz.
            return 1;
        }
        return 0;
    }

    // Chrome portni yopganini faqat stdin EOF bildiradi; kutib qolsak yetim jarayon qoladi.
    private static void KirishniKuzat()
    {
        try
        {
            Stream kirish = Console.OpenStandardInput();
            byte[] bosh = new byte[4];
            while (Toldir(kirish, bosh))
            {
                uint uzunlik = BitConverter.ToUInt32(bosh, 0);
                // Bunday uzunlik oqim buzilganini bildiradi: keyingi xabar chegarasini topib bo'lmaydi.
                if (uzunlik > KirishChegarasi) break;
                byte[] tana = new byte[uzunlik];
                if (!Toldir(kirish, tana)) break;
                Tahlil(tana);
            }
        }
        catch (Exception) { }
        Environment.Exit(0);
    }

    private static bool Toldir(Stream oqim, byte[] bufer)
    {
        int bor = 0;
        while (bor < bufer.Length)
        {
            int n = oqim.Read(bufer, bor, bufer.Length - bor);
            if (n <= 0) return false;
            bor += n;
        }
        return true;
    }

    private static void Tahlil(byte[] tana)
    {
        try
        {
            Dictionary<string, object> xabar = new JavaScriptSerializer().DeserializeObject(Encoding.UTF8.GetString(tana)) as Dictionary<string, object>;
            if (xabar == null) return;
            object nom;
            if (xabar.TryGetValue("buyruq", out nom) && "joy".Equals(nom)) Joy.Sora();
            else Musiqa.Qabul(xabar);
        }
        // Buzuq JSON e'tiborsiz qoladi: uzunligi ma'lum, keyingi xabar joyida.
        catch (Exception) { }
    }

    private static void Olchash()
    {
        Stopwatch soat = Stopwatch.StartNew();
        long past, yuqori;
        Oqi(out past, out yuqori); // boshlang'ich nuqta
        double oldingiVaqt = soat.Elapsed.TotalSeconds;
        long navbat = 500;

        while (true)
        {
            long kutish = navbat - soat.ElapsedMilliseconds;
            if (kutish > 0) Thread.Sleep((int)kutish);
            // Uyqudan keyin o'tkazib yuborilgan qadamlar ketma-ket otilib ketmasin.
            navbat = Math.Max(navbat, soat.ElapsedMilliseconds) + 1000;

            bool ulangan = Oqi(out past, out yuqori);
            double hozir = soat.Elapsed.TotalSeconds;
            double oraliq = hozir - oldingiVaqt;
            oldingiVaqt = hozir;

            bool yuborildi = Yubor(string.Format(CultureInfo.InvariantCulture,
                "{{\"tur\":\"tezlik\",\"past\":{0},\"yuqori\":{1},\"ulangan\":{2}}}",
                (long)(past / oraliq), (long)(yuqori / oraliq), ulangan ? "true" : "false"));
            if (!yuborildi) return;
        }
    }

    // .NET'ning konsol oqimi uzilgan quvur xatosini yutib yuboradi va dastur behuda ishlayveradi,
    // shuning uchun xom binar yozuv to'g'ridan-to'g'ri WriteFile bilan qilinadi (buferi yo'q, Flush shart emas).
    internal static bool Yubor(string matn)
    {
        byte[] tana = Encoding.UTF8.GetBytes(matn);
        byte[] xabar = new byte[4 + tana.Length];
        for (int i = 0; i < 4; i++) xabar[i] = (byte)(tana.Length >> (8 * i));
        Buffer.BlockCopy(tana, 0, xabar, 4, tana.Length);
        // Tezlik va musiqa alohida oqimlardan yozadi: xabarlar bir-biriga aralashsa Chrome portni uzadi.
        lock (yozishQulfi)
        {
            int yozildi;
            return WriteFile(chiqish, xabar, xabar.Length, out yozildi, IntPtr.Zero) && yozildi == xabar.Length;
        }
    }

    // Oldingi o'qishdan beri o'tgan baytlar. Ro'yxat har safar qayta olinadi, chunki Wi-Fi uzilib ulanishi mumkin.
    private static bool Oqi(out long past, out long yuqori)
    {
        past = 0;
        yuqori = 0;
        bool ulangan = false;
        NetworkInterface[] adapterlar;
        try { adapterlar = NetworkInterface.GetAllNetworkInterfaces(); }
        catch (NetworkInformationException) { return false; }

        foreach (NetworkInterface adapter in adapterlar)
        {
            try
            {
                if (!Mosmi(adapter)) continue;
                IPInterfaceStatistics hisob = adapter.GetIPStatistics();
                long[] hozirgi = { hisob.BytesReceived, hisob.BytesSent };
                long[] avvalgi;
                if (oldingi.TryGetValue(adapter.Id, out avvalgi))
                {
                    // Hisoblagich kamaysa (reset) manfiy tezlik chiqmasin.
                    past += Math.Max(0, hozirgi[0] - avvalgi[0]);
                    yuqori += Math.Max(0, hozirgi[1] - avvalgi[1]);
                }
                oldingi[adapter.Id] = hozirgi;
                ulangan = true;
            }
            // Adapter ro'yxat olingandan keyin yo'qolishi mumkin; qolganlari sanalaveradi.
            catch (NetworkInformationException) { }
        }
        return ulangan;
    }

    private static bool Mosmi(NetworkInterface adapter)
    {
        if (adapter.OperationalStatus != OperationalStatus.Up) return false;
        if (adapter.NetworkInterfaceType == NetworkInterfaceType.Loopback) return false;
        if (adapter.NetworkInterfaceType == NetworkInterfaceType.Tunnel) return false;

        IPInterfaceProperties xossa = adapter.GetIPProperties();
        bool shlyuzBor = false;
        foreach (GatewayIPAddressInformation shlyuz in xossa.GatewayAddresses)
        {
            string manzil = shlyuz.Address.ToString();
            if (manzil != "0.0.0.0" && manzil != "::") shlyuzBor = true;
        }
        return shlyuzBor && Jismoniymi(xossa);
    }

    // Virtual adapter (Hyper-V, WSL, VirtualBox, VMware, VPN) trafigi jismoniy adapterdan ham o'tadi.
    // Nom bo'yicha ro'yxat har yangi VPN'da eskiradi, Windows'ning "apparat interfeysi" bayrog'i esa eskirmaydi.
    private static bool Jismoniymi(IPInterfaceProperties xossa)
    {
        int indeks;
        try { indeks = xossa.GetIPv4Properties().Index; }
        catch (NetworkInformationException) { indeks = xossa.GetIPv6Properties().Index; }

        IntPtr qator = Marshal.AllocHGlobal(QatorHajmi);
        try
        {
            Marshal.Copy(new byte[QatorHajmi], 0, qator, QatorHajmi);
            Marshal.WriteInt32(qator, IndeksOfseti, indeks);
            return GetIfEntry2(qator) == 0 && (Marshal.ReadByte(qator, BayroqOfseti) & 1) != 0;
        }
        finally
        {
            Marshal.FreeHGlobal(qator);
        }
    }
}
