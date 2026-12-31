using System.Linq.Expressions;
using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using MysteryKargo.Api.Veri;

namespace MysteryKargo.Api;

public static class KargoUclari
{
    private const int SayfaBoyutu = 10;

    public static void MapKargoUclari(this IEndpointRouteBuilder app)
    {
        var api = app.MapGroup("/api");
        api.MapGet("/ozet", OzetAsync);
        api.MapGet("/rapor", (KargoDbContext db, TimeProvider saat, CancellationToken iptal) => GuzergahRaporu.AlAsync(db, saat, iptal));
        api.MapGet("/kargolar", ListeleAsync);
        api.MapPost("/kargolar", EkleAsync);
        api.MapGet("/kargolar/{takipNo}", DetayAsync);
        api.MapPost("/kargolar/{takipNo}/durum", IlerletAsync);
        api.MapGet("/takip/{takipNo}", TakipAsync);
    }

    private static Expression<Func<Kargo, bool>> GecikenMi(DateOnly bugun) =>
        k => k.Durum != KargoDurumu.TeslimEdildi && k.TahminiTeslim < bugun;

    private static KargoSatiri Satir(Kargo k, DateOnly bugun) => new(k.TakipNo, k.Gonderen, k.Alici, k.CikisSehri, k.VarisSehri,
        k.AgirlikKg, k.Durum, k.OlusturmaUtc, k.TahminiTeslim, k.TeslimUtc, GecikenMi(bugun).Compile()(k));

    private static List<HareketSatiri> Hareketler(Kargo k) =>
        [.. k.Hareketler.OrderByDescending(h => h.ZamanUtc).ThenByDescending(h => h.Durum).Select(h => new HareketSatiri(h.Durum, h.Konum, h.ZamanUtc))];

    private static async Task<Ozet> OzetAsync(KargoDbContext db, TimeProvider saat, CancellationToken iptal)
    {
        var bugun = Takvim.Bugun(saat);
        var ilkGun = bugun.AddDays(-6);
        var baslangic = Takvim.GunBasiUtc(ilkGun);

        var durumlar = await db.Kargolar.GroupBy(k => k.Durum).Select(g => new { g.Key, Adet = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.Adet, iptal);
        var geciken = await db.Kargolar.CountAsync(GecikenMi(bugun), iptal);
        var olusan = await db.Kargolar.Where(k => k.OlusturmaUtc >= baslangic).Select(k => k.OlusturmaUtc).ToListAsync(iptal);
        var teslim = await db.Kargolar.Where(k => k.TeslimUtc >= baslangic).Select(k => k.TeslimUtc!.Value).ToListAsync(iptal);
        var sehirler = await db.Kargolar.GroupBy(k => k.VarisSehri).Select(g => new { Sehir = g.Key, Adet = g.Count() })
            .OrderByDescending(s => s.Adet).ThenBy(s => s.Sehir).Take(5).ToListAsync(iptal);
        var rotalar = await db.Kargolar.Where(k => k.Durum != KargoDurumu.TeslimEdildi)
            .GroupBy(k => new { k.CikisSehri, k.VarisSehri })
            .Select(g => new { g.Key.CikisSehri, g.Key.VarisSehri, Adet = g.Count(), Geciken = g.Count(k => k.TahminiTeslim < bugun) })
            .OrderBy(r => r.CikisSehri).ThenBy(r => r.VarisSehri).ToListAsync(iptal);

        var gunler = Enumerable.Range(0, 7).Select(ilkGun.AddDays)
            .Select(g => new GunSayisi(g, olusan.Count(z => Takvim.Gun(z) == g), teslim.Count(z => Takvim.Gun(z) == g))).ToList();
        int Adet(KargoDurumu d) => durumlar.GetValueOrDefault(d);
        return new Ozet(durumlar.Values.Sum(), Adet(KargoDurumu.Hazirlaniyor), Adet(KargoDurumu.Yolda), Adet(KargoDurumu.Dagitimda),
            Adet(KargoDurumu.TeslimEdildi), geciken, gunler, [.. sehirler.Select(s => new SehirSayisi(s.Sehir, s.Adet))],
            [.. rotalar.Select(r => new Rota(r.CikisSehri, r.VarisSehri, r.Adet, r.Geciken))]);
    }

    private static async Task<KargoSayfasi> ListeleAsync(KargoDbContext db, TimeProvider saat, CancellationToken iptal,
        string? ara = null, KargoDurumu? durum = null, string? cikis = null, string? sehir = null, bool bekleyen = false, bool geciken = false, int sayfa = 1)
    {
        var bugun = Takvim.Bugun(saat);
        var sorgu = db.Kargolar.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(ara))
        {
            var a = ara.Trim();
            sorgu = sorgu.Where(k => k.TakipNo.Contains(a) || k.Gonderen.Contains(a) || k.Alici.Contains(a));
        }
        if (durum is not null) sorgu = sorgu.Where(k => k.Durum == durum);
        if (!string.IsNullOrWhiteSpace(sehir)) sorgu = sorgu.Where(k => k.VarisSehri == sehir);
        if (!string.IsNullOrWhiteSpace(cikis)) sorgu = sorgu.Where(k => k.CikisSehri == cikis);
        if (bekleyen) sorgu = sorgu.Where(k => k.Durum != KargoDurumu.TeslimEdildi);
        if (geciken) sorgu = sorgu.Where(GecikenMi(bugun));

        var toplam = await sorgu.CountAsync(iptal);
        sayfa = Math.Clamp(sayfa, 1, Math.Max(1, (toplam + SayfaBoyutu - 1) / SayfaBoyutu));
        var kayitlar = await sorgu.OrderByDescending(k => k.OlusturmaUtc).ThenByDescending(k => k.Id)
            .Skip((sayfa - 1) * SayfaBoyutu).Take(SayfaBoyutu).ToListAsync(iptal);
        return new KargoSayfasi([.. kayitlar.Select(k => Satir(k, bugun))], toplam, sayfa, SayfaBoyutu);
    }

    private static Task<Kargo?> BulAsync(KargoDbContext db, string takipNo, CancellationToken iptal) =>
        db.Kargolar.Include(k => k.Hareketler).FirstOrDefaultAsync(k => k.TakipNo == takipNo.Trim().ToUpperInvariant(), iptal);

    private static async Task<IResult> DetayAsync(string takipNo, KargoDbContext db, TimeProvider saat, CancellationToken iptal) =>
        await BulAsync(db, takipNo, iptal) is { } k ? Results.Ok(new KargoDetayi(Satir(k, Takvim.Bugun(saat)), Hareketler(k))) : Bulunamadi();

    private static async Task<IResult> TakipAsync(string takipNo, KargoDbContext db, TimeProvider saat, CancellationToken iptal) =>
        await BulAsync(db, takipNo, iptal) is { } k
            ? Results.Ok(new TakipSonucu(k.TakipNo, k.CikisSehri, k.VarisSehri, k.Durum, k.TahminiTeslim, Satir(k, Takvim.Bugun(saat)).Geciken, Hareketler(k)))
            : Bulunamadi();

    private static async Task<IResult> EkleAsync(YeniKargo istek, KargoDbContext db, TimeProvider saat, CancellationToken iptal)
    {
        var bugun = Takvim.Bugun(saat);
        if (istek.TahminiTeslim < bugun)
            return Results.ValidationProblem(new Dictionary<string, string[]> { ["TahminiTeslim"] = ["Tahmini teslim tarihi geçmişte olamaz."] });

        var simdi = saat.GetUtcNow().UtcDateTime;
        string takipNo;
        do takipNo = $"MK{RandomNumberGenerator.GetInt32(100_000_000):D8}";
        while (await db.Kargolar.AnyAsync(k => k.TakipNo == takipNo, iptal));

        var kargo = new Kargo
        {
            TakipNo = takipNo, Gonderen = istek.Gonderen.Trim(), Alici = istek.Alici.Trim(),
            CikisSehri = istek.CikisSehri.Trim(), VarisSehri = istek.VarisSehri.Trim(),
            AgirlikKg = decimal.Round(istek.AgirlikKg, 2, MidpointRounding.AwayFromZero), // tablodaki hassasiyet
            Durum = KargoDurumu.Hazirlaniyor, OlusturmaUtc = simdi, TahminiTeslim = istek.TahminiTeslim
        };
        kargo.Hareketler.Add(new KargoHareketi { Durum = KargoDurumu.Hazirlaniyor, Konum = kargo.CikisSehri, ZamanUtc = simdi });
        db.Kargolar.Add(kargo);
        await db.SaveChangesAsync(iptal);
        return Results.Created($"/api/kargolar/{takipNo}", new KargoDetayi(Satir(kargo, bugun), Hareketler(kargo)));
    }

    private static async Task<IResult> IlerletAsync(string takipNo, DurumIlerletme istek, KargoDbContext db, TimeProvider saat, CancellationToken iptal)
    {
        if (await BulAsync(db, takipNo, iptal) is not { } kargo) return Bulunamadi();
        if (kargo.SonrakiDurum != istek.YeniDurum)
            return DurumUygunDegil();
        kargo.Ilerlet(istek.Konum.Trim(), saat.GetUtcNow().UtcDateTime);
        try { await db.SaveChangesAsync(iptal); }
        catch (DbUpdateConcurrencyException) { return DurumUygunDegil(); }
        return Results.Ok(new KargoDetayi(Satir(kargo, Takvim.Bugun(saat)), Hareketler(kargo)));
    }

    private static IResult DurumUygunDegil() =>
        Results.Problem("Kargonun durumu bu adıma geçmeye uygun değil. Sayfayı yenileyip tekrar dene.", statusCode: StatusCodes.Status409Conflict);

    private static IResult Bulunamadi() => Results.Problem("Bu takip numarasıyla kargo bulunamadı.", statusCode: StatusCodes.Status404NotFound);
}
