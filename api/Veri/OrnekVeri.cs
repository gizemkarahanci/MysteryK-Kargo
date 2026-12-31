using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;

namespace MysteryKargo.Api.Veri;

/// <summary>Boş veritabanını ornek-veri/kargolar.json içindeki uydurma kayıtlarla doldurur.</summary>
public static class OrnekVeri
{
    private record Satir(string TakipNo, string Gonderen, string Alici, string CikisSehri, string VarisSehri,
        decimal AgirlikKg, int TahminiGun, List<Adim> Hareketler);
    // SaatOnce: hareketin, verinin yüklendiği andan kaç saat önce olduğu.
    private record Adim(KargoDurumu Durum, string Konum, double SaatOnce);

    private static readonly JsonSerializerOptions Ayar = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    public static async Task YukleAsync(KargoDbContext db, TimeProvider saat, string dosya)
    {
        if (await db.Kargolar.AnyAsync()) return;
        var satirlar = JsonSerializer.Deserialize<List<Satir>>(await File.ReadAllTextAsync(dosya), Ayar)!;
        var simdi = saat.GetUtcNow().UtcDateTime;
        db.Kargolar.AddRange(satirlar.Select(s =>
        {
            var hareketler = s.Hareketler
                .Select(h => new KargoHareketi { Durum = h.Durum, Konum = h.Konum, ZamanUtc = simdi.AddHours(-h.SaatOnce) }).ToList();
            var son = hareketler[^1];
            return new Kargo
            {
                TakipNo = s.TakipNo, Gonderen = s.Gonderen, Alici = s.Alici, CikisSehri = s.CikisSehri, VarisSehri = s.VarisSehri,
                AgirlikKg = s.AgirlikKg, Durum = son.Durum, OlusturmaUtc = hareketler[0].ZamanUtc,
                TahminiTeslim = Takvim.Bugun(saat).AddDays(s.TahminiGun),
                TeslimUtc = son.Durum == KargoDurumu.TeslimEdildi ? son.ZamanUtc : null, Hareketler = hareketler
            };
        }));
        await db.SaveChangesAsync();
    }
}
