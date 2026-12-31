using Microsoft.EntityFrameworkCore;
using MysteryKargo.Api.Veri;
using Testcontainers.MsSql;

namespace MysteryKargo.Api.Tests;

/// <summary>Rapor düz SQL kullandığı için gerçek SQL Server'da denenir. Docker gerekir.</summary>
public sealed class RaporTestleri : IAsyncLifetime
{
    private sealed class SabitSaat : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => new(2026, 3, 10, 22, 30, 0, TimeSpan.Zero); // Türkiye'de 11 Mart
    }

    private readonly MsSqlContainer _sunucu = new MsSqlBuilder("mcr.microsoft.com/mssql/server:2022-latest").Build();
    public Task InitializeAsync() => _sunucu.StartAsync();
    public Task DisposeAsync() => _sunucu.DisposeAsync().AsTask();

    private static Kargo Yeni(int no, string varis, DateOnly tahmini, DateTime? teslim) => new()
    {
        TakipNo = $"MK{no:D8}", Gonderen = "Nar Butik", Alici = "Işıl Tunalı", CikisSehri = "İzmir", VarisSehri = varis, AgirlikKg = 1,
        Durum = teslim is null ? KargoDurumu.Yolda : KargoDurumu.TeslimEdildi, TahminiTeslim = tahmini,
        OlusturmaUtc = new DateTime(2026, 3, 5, 12, 0, 0, DateTimeKind.Utc), TeslimUtc = teslim
    };

    [Fact]
    public async Task Rapor_sureyi_ve_gecikmeyi_dogru_hesaplar()
    {
        await using var db = new KargoDbContext(new DbContextOptionsBuilder<KargoDbContext>().UseSqlServer(_sunucu.GetConnectionString()
            .Replace("Database=master", "Database=RaporTesti")).Options);
        await db.Database.MigrateAsync();
        db.Kargolar.AddRange(
            Yeni(1, "Ankara", new(2026, 3, 8), new DateTime(2026, 3, 7, 12, 0, 0, DateTimeKind.Utc)),   // 2 gün, zamanında
            Yeni(2, "Ankara", new(2026, 3, 8), new DateTime(2026, 3, 8, 21, 30, 0, DateTimeKind.Utc)),  // Türkiye'de 9 Mart: gecikti
            Yeni(3, "Van", new(2026, 3, 10), null),                                                     // bugün 11 Mart: gecikti
            Yeni(4, "Bursa", new(2026, 3, 11), null));                                                  // son günü bugün: gecikmedi
        await db.SaveChangesAsync();

        var rapor = await GuzergahRaporu.AlAsync(db, new SabitSaat());

        Assert.Equal((4, 2), (rapor.Adet, rapor.Geciken));
        Assert.Equal(["Van", "Ankara", "Bursa"], rapor.Guzergahlar.Select(g => g.Varis));
        var ankara = rapor.Guzergahlar[1];
        Assert.Equal((2, 2, 1), (ankara.Adet, ankara.Teslim, ankara.Geciken));
        Assert.Equal((2 + 3.3958) / 2, ankara.OrtalamaGun!.Value, 3);
        Assert.Null(rapor.Guzergahlar[0].OrtalamaGun);
        Assert.Equal(ankara.OrtalamaGun.Value, rapor.OrtalamaGun!.Value, 6);

        // Aramada Türkçe büyük/küçük harf kuralı da yalnızca burada denenebilir.
        Assert.Equal(4, await db.Kargolar.CountAsync(k => k.Alici.Contains("IŞIL")));
        Assert.Equal(0, await db.Kargolar.CountAsync(k => k.Alici.Contains("İŞİL")));
    }
}
