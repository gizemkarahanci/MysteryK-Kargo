using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using MysteryKargo.Api.Veri;

namespace MysteryKargo.Api.Tests;

public sealed class KargoApiTestleri : IDisposable
{
    // 10 Mart 2026 22:30 UTC, Türkiye'de 11 Mart 01:30: gün sınırı hataları burada ortaya çıkar.
    private sealed class SabitSaat : TimeProvider
    {
        public DateTimeOffset Simdi = new(2026, 3, 10, 22, 30, 0, TimeSpan.Zero);
        public override DateTimeOffset GetUtcNow() => Simdi;
    }

    private readonly SabitSaat _saat = new();
    private readonly SqliteConnection _baglanti = new("DataSource=:memory:");
    private readonly WebApplicationFactory<Program> _uygulama;
    private readonly HttpClient _istemci;

    public KargoApiTestleri()
    {
        _baglanti.Open();
        _uygulama = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseEnvironment("Test");
            b.ConfigureServices(s =>
            {
                s.RemoveAll<IDbContextOptionsConfiguration<KargoDbContext>>();
                s.RemoveAll<DbContextOptions<KargoDbContext>>();
                s.AddDbContext<KargoDbContext>(o => o.UseSqlite(_baglanti));
                s.RemoveAll<TimeProvider>();
                s.AddSingleton<TimeProvider>(_saat);
            });
        });
        _istemci = _uygulama.CreateClient();
        using var kapsam = _uygulama.Services.CreateScope();
        kapsam.ServiceProvider.GetRequiredService<KargoDbContext>().Database.EnsureCreated();
    }

    public void Dispose() { _uygulama.Dispose(); _baglanti.Dispose(); }

    private Task<HttpResponseMessage> Gonder(string alici = "Elif Karacan", string varis = "Ankara", string tarih = "2026-03-13", double kg = 2.5) =>
        _istemci.PostAsJsonAsync("/api/kargolar", new { gonderen = "Nar Butik", alici, cikisSehri = "İzmir", varisSehri = varis, agirlikKg = kg, tahminiTeslim = tarih });

    private async Task<string> Ekle(string alici = "Elif Karacan", string varis = "Ankara", string tarih = "2026-03-13")
    {
        var yanit = await Gonder(alici, varis, tarih);
        Assert.Equal(HttpStatusCode.Created, yanit.StatusCode);
        return (await yanit.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("kargo").GetProperty("takipNo").GetString()!;
    }

    private Task<HttpResponseMessage> Ilerlet(string no, string durum) =>
        _istemci.PostAsJsonAsync($"/api/kargolar/{no}/durum", new { yeniDurum = durum, konum = "Ankara" });

    private Task<JsonElement> Al(string yol) => _istemci.GetFromJsonAsync<JsonElement>(yol);

    [Fact]
    public async Task Yeni_kargo_hazirlaniyor_durumunda_baslar()
    {
        var no = await Ekle();
        Assert.Matches("^MK[0-9]{8}$", no);
        var detay = await Al($"/api/kargolar/{no}");
        Assert.Equal("Hazirlaniyor", detay.GetProperty("kargo").GetProperty("durum").GetString());
        Assert.Equal(1, detay.GetProperty("hareketler").GetArrayLength());
        Assert.EndsWith("Z", detay.GetProperty("kargo").GetProperty("olusturmaUtc").GetString());
    }

    [Theory]
    [InlineData("", "2026-03-13", 2)]
    [InlineData("Elif", "2026-03-10", 2)] // Türkiye'de bugün 11 Mart
    [InlineData("Elif", "2026-03-13", 0)]
    public async Task Hatali_kargo_kabul_edilmez(string alici, string tarih, double kg) =>
        Assert.Equal(HttpStatusCode.BadRequest, (await Gonder(alici, "Ankara", tarih, kg)).StatusCode);

    [Fact]
    public async Task Agirlik_kaydedildigi_gibi_doner()
    {
        var yanit = await (await Gonder("Elif", "Ankara", "2026-03-13", 2.345)).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(2.35m, yanit.GetProperty("kargo").GetProperty("agirlikKg").GetDecimal());
    }

    [Fact]
    public async Task Durum_yalnizca_sirayla_ilerler()
    {
        var no = await Ekle();
        Assert.Equal(HttpStatusCode.Conflict, (await Ilerlet(no, "TeslimEdildi")).StatusCode);
        foreach (var durum in new[] { "Yolda", "Dagitimda", "TeslimEdildi" })
            Assert.Equal(HttpStatusCode.OK, (await Ilerlet(no, durum)).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await Ilerlet(no, "TeslimEdildi")).StatusCode);

        var takip = await Al($"/api/takip/{no.ToLowerInvariant()}");
        Assert.Equal(4, takip.GetProperty("hareketler").GetArrayLength());
        Assert.Equal("TeslimEdildi", takip.GetProperty("hareketler")[0].GetProperty("durum").GetString());
    }

    [Fact]
    public async Task Tahmini_gunu_gecen_kargo_geciken_olur_teslim_edilince_cikar()
    {
        var no = await Ekle(tarih: "2026-03-11");
        Assert.Equal(0, (await Al("/api/ozet")).GetProperty("geciken").GetInt32());
        _saat.Simdi = _saat.Simdi.AddDays(1);
        Assert.Equal(1, (await Al("/api/ozet")).GetProperty("geciken").GetInt32());
        Assert.Equal(1, (await Al("/api/kargolar?geciken=true")).GetProperty("toplam").GetInt32());
        var rota = (await Al("/api/ozet")).GetProperty("rotalar")[0];
        Assert.Equal("İzmir", rota.GetProperty("cikis").GetString());
        Assert.Equal(1, rota.GetProperty("geciken").GetInt32());

        foreach (var durum in new[] { "Yolda", "Dagitimda", "TeslimEdildi" }) await Ilerlet(no, durum);
        var ozet = await Al("/api/ozet");
        Assert.Equal(0, ozet.GetProperty("geciken").GetInt32());
        Assert.Equal(0, ozet.GetProperty("rotalar").GetArrayLength());
    }

    [Fact]
    public async Task Ozet_gunleri_turkiye_saatine_gore_sayar()
    {
        await Ekle();
        var gunler = (await Al("/api/ozet")).GetProperty("sonYediGun");
        Assert.Equal(7, gunler.GetArrayLength());
        Assert.Equal("2026-03-11", gunler[6].GetProperty("gun").GetString());
        Assert.Equal(1, gunler[6].GetProperty("olusan").GetInt32());
    }

    [Fact]
    public async Task Liste_filtrelenir_ve_sayfalanir()
    {
        for (var i = 0; i < 11; i++) await Ekle($"Alıcı {i}");
        await Ekle("Mert Ormanlı", "Bursa");
        Assert.Equal(1, (await Al("/api/kargolar?ara=Ormanl")).GetProperty("toplam").GetInt32());
        Assert.Equal(1, (await Al("/api/kargolar?sehir=Bursa")).GetProperty("toplam").GetInt32());
        Assert.Equal(1, (await Al("/api/kargolar?sehir=Bursa&cikis=İzmir&bekleyen=true")).GetProperty("toplam").GetInt32());
        Assert.Equal(0, (await Al("/api/kargolar?cikis=Bursa")).GetProperty("toplam").GetInt32());
        Assert.Equal(12, (await Al("/api/kargolar?durum=Hazirlaniyor")).GetProperty("toplam").GetInt32());
        Assert.Equal(2, (await Al("/api/kargolar?sayfa=2")).GetProperty("kayitlar").GetArrayLength());
        Assert.Equal(2, (await Al("/api/kargolar?sayfa=99")).GetProperty("sayfa").GetInt32());
    }

    [Fact]
    public async Task Takip_sayfasi_kisisel_bilgi_gostermez()
    {
        var no = await Ekle("Elif Karacan");
        var metin = await _istemci.GetStringAsync($"/api/takip/{no}");
        Assert.DoesNotContain("Karacan", metin);
        Assert.DoesNotContain("Nar Butik", metin);
        Assert.Equal(HttpStatusCode.NotFound, (await _istemci.GetAsync("/api/takip/MK00000000")).StatusCode);
    }
}
