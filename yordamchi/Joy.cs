// Aniq joy: Chrome'ning o'z usuli Windows'da javobsiz qolishi mumkin, Windows esa Wi-Fi bo'yicha bir-ikki soniyada topadi.
// Faqat foydalanuvchi tugmani bosganda so'raladi; natija kengaytmaga boradi, boshqa hech qayerga yuborilmaydi va yozilmaydi.
using System;
using System.Diagnostics;
using System.Globalization;
using System.Threading;
using Windows.Devices.Geolocation;
using Windows.Foundation;

internal static class Joy
{
    private const int KutishMs = 40000;
    private const double YetarliM = 1000;
    private static int band;

    /// <summary>Alohida oqimda: javob kutilayotganda tezlik, musiqa va stdin kuzatuvi to'xtamasin.</summary>
    public static void Sora()
    {
        // Tugma ketma-ket bosilsa ham bitta so'rov yuradi, javobi hammasiga yetadi.
        if (Interlocked.CompareExchange(ref band, 1, 0) != 0) return;
        Thread oqim = new Thread(Bajar);
        oqim.IsBackground = true;
        oqim.Start();
    }

    private static void Bajar()
    {
        string javob;
        try
        {
            if (Kut(Geolocator.RequestAccessAsync()) != GeolocationAccessStatus.Allowed) javob = Xato("ruxsat");
            else
            {
                Geolocator g = new Geolocator();
                g.DesiredAccuracy = PositionAccuracy.High;
                // Kuzatuv ochiq tursa Windows Wi-Fi qidiruvini to'xtatmaydi: aniq natija tezroq keladi.
                g.ReportInterval = 1000;
                g.PositionChanged += Kuzat;
                Geocoordinate k = Eng(g);
                BasicGeoposition p = k.Point.Position;
                javob = "{\"tur\":\"joy\",\"lat\":" + Son(p.Latitude, "F5") + ",\"lon\":" + Son(p.Longitude, "F5") + ",\"aniqlik\":" + Son(k.Accuracy, "F0") + "}";
            }
        }
        catch (Exception) { javob = Xato("topilmadi"); }
        Interlocked.Exchange(ref band, 0);
        Tezlik.Yubor(javob);
    }

    // Windows birinchi bo'lib internet manzilidan olingan, yuzlab km xatoli joyni berishi mumkin; Wi-Fi bo'yichasi keyinroq keladi.
    private static Geocoordinate Eng(Geolocator g)
    {
        Geocoordinate eng = null;
        Stopwatch soat = Stopwatch.StartNew();
        while (soat.ElapsedMilliseconds < KutishMs)
        {
            try
            {
                Geocoordinate k = Kut(g.GetGeopositionAsync(TimeSpan.Zero, TimeSpan.FromSeconds(6))).Coordinate;
                if (eng == null || k.Accuracy < eng.Accuracy) eng = k;
                if (eng.Accuracy <= YetarliM) break;
            }
            catch (Exception) { if (eng == null && soat.ElapsedMilliseconds > KutishMs / 2) throw; }
            Thread.Sleep(700);
        }
        if (eng == null) throw new TimeoutException();
        return eng;
    }

    private static void Kuzat(Geolocator g, PositionChangedEventArgs e) { }

    private static string Son(double n, string shakl) { return n.ToString(shakl, CultureInfo.InvariantCulture); }

    private static string Xato(string sabab) { return "{\"tur\":\"joy\",\"xato\":\"" + sabab + "\"}"; }

    private static T Kut<T>(IAsyncOperation<T> amal)
    {
        for (int i = 0; i < 140 && amal.Status == AsyncStatus.Started; i++) Thread.Sleep(50);
        if (amal.Status != AsyncStatus.Completed)
        {
            amal.Cancel();
            throw new TimeoutException();
        }
        T natija = amal.GetResults();
        amal.Close();
        return natija;
    }
}
