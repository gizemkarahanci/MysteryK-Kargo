using System.ComponentModel.DataAnnotations;

namespace MysteryKargo.Api;

public record KargoSatiri(string TakipNo, string Gonderen, string Alici, string CikisSehri, string VarisSehri,
    decimal AgirlikKg, KargoDurumu Durum, DateTime OlusturmaUtc, DateOnly TahminiTeslim, DateTime? TeslimUtc, bool Geciken);
public record HareketSatiri(KargoDurumu Durum, string Konum, DateTime ZamanUtc);
public record KargoDetayi(KargoSatiri Kargo, IReadOnlyList<HareketSatiri> Hareketler);
public record KargoSayfasi(IReadOnlyList<KargoSatiri> Kayitlar, int Toplam, int Sayfa, int SayfaBoyutu);

/// <summary>Herkese açık takip sayfası: ad, soyad ve ağırlık bilgisi içermez.</summary>
public record TakipSonucu(string TakipNo, string CikisSehri, string VarisSehri, KargoDurumu Durum,
    DateOnly TahminiTeslim, bool Geciken, IReadOnlyList<HareketSatiri> Hareketler);

public record GunSayisi(DateOnly Gun, int Olusan, int Teslim);
public record SehirSayisi(string Sehir, int Adet);
/// <summary>Teslim edilmemiş kargoların iki şehir arasındaki toplamı.</summary>
public record Rota(string Cikis, string Varis, int Adet, int Geciken);
public record Ozet(int Toplam, int Hazirlaniyor, int Yolda, int Dagitimda, int TeslimEdildi, int Geciken,
    IReadOnlyList<GunSayisi> SonYediGun, IReadOnlyList<SehirSayisi> Sehirler, IReadOnlyList<Rota> Rotalar);

public record RaporSatiri(string Cikis, string Varis, int Adet, int Teslim, double? OrtalamaGun, int Geciken);
public record Rapor(int Adet, int Geciken, double? OrtalamaGun, IReadOnlyList<RaporSatiri> Guzergahlar);

public class YeniKargo
{
    [Required(ErrorMessage = "Gönderen gerekli."), StringLength(100, ErrorMessage = "En fazla 100 karakter.")]
    public string Gonderen { get; set; } = "";
    [Required(ErrorMessage = "Alıcı gerekli."), StringLength(100, ErrorMessage = "En fazla 100 karakter.")]
    public string Alici { get; set; } = "";
    [Required(ErrorMessage = "Çıkış şehri gerekli."), StringLength(50, ErrorMessage = "En fazla 50 karakter.")]
    public string CikisSehri { get; set; } = "";
    [Required(ErrorMessage = "Varış şehri gerekli."), StringLength(50, ErrorMessage = "En fazla 50 karakter.")]
    public string VarisSehri { get; set; } = "";
    [Range(0.1, 1000, ErrorMessage = "Ağırlık 0,1 ile 1000 kg arasında olmalı.")]
    public decimal AgirlikKg { get; set; }
    public DateOnly TahminiTeslim { get; set; }
}

public class DurumIlerletme
{
    /// <summary>Beklenen yeni durum. Kargo bu sırada başkası tarafından ilerletildiyse istek reddedilir.</summary>
    public KargoDurumu YeniDurum { get; set; }
    [Required(ErrorMessage = "Konum gerekli."), StringLength(100, ErrorMessage = "En fazla 100 karakter.")]
    public string Konum { get; set; } = "";
}
