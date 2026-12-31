namespace MysteryKargo.Api;

public enum KargoDurumu { Hazirlaniyor, Yolda, Dagitimda, TeslimEdildi }

public class Kargo
{
    public int Id { get; set; }
    public required string TakipNo { get; set; }
    public required string Gonderen { get; set; }
    public required string Alici { get; set; }
    public required string CikisSehri { get; set; }
    public required string VarisSehri { get; set; }
    public decimal AgirlikKg { get; set; }
    public KargoDurumu Durum { get; set; }
    public DateTime OlusturmaUtc { get; set; }
    public DateOnly TahminiTeslim { get; set; }
    public DateTime? TeslimUtc { get; set; }
    public List<KargoHareketi> Hareketler { get; set; } = [];

    /// <summary>Durum her seferinde yalnızca bir adım ilerler; teslim edilen kargo değişmez.</summary>
    public KargoDurumu? SonrakiDurum => Durum == KargoDurumu.TeslimEdildi ? null : Durum + 1;

    public void Ilerlet(string konum, DateTime simdiUtc)
    {
        Durum = SonrakiDurum ?? throw new InvalidOperationException("Teslim edilen kargonun durumu değiştirilemez.");
        if (Durum == KargoDurumu.TeslimEdildi) TeslimUtc = simdiUtc;
        Hareketler.Add(new KargoHareketi { Durum = Durum, Konum = konum, ZamanUtc = simdiUtc });
    }
}

public class KargoHareketi
{
    public int Id { get; set; }
    public int KargoId { get; set; }
    public KargoDurumu Durum { get; set; }
    public required string Konum { get; set; }
    public DateTime ZamanUtc { get; set; }
}
