using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace MysteryKargo.Api.Veri;

public static class GuzergahRaporu
{
    private static readonly string Sorgu = Oku();

    private static string Oku()
    {
        using var akis = typeof(GuzergahRaporu).Assembly.GetManifestResourceStream("GuzergahRaporu.sql")!;
        return new StreamReader(akis).ReadToEnd();
    }

    public static async Task<Rapor> AlAsync(KargoDbContext db, TimeProvider saat, CancellationToken iptal = default)
    {
        var bugun = new SqlParameter("@bugun", System.Data.SqlDbType.Date) { Value = Takvim.Bugun(saat) };
        var satirlar = await db.Database.SqlQueryRaw<RaporSatiri>(Sorgu, bugun).ToListAsync(iptal);
        var teslim = satirlar.Sum(s => s.Teslim);
        return new Rapor(satirlar.Sum(s => s.Adet), satirlar.Sum(s => s.Geciken),
            teslim == 0 ? null : satirlar.Sum(s => (s.OrtalamaGun ?? 0) * s.Teslim) / teslim, satirlar);
    }
}
