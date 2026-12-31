namespace MysteryKargo.Api;

/// <summary>Gün hesapları Türkiye saatine göre yapılır (UTC+3, yaz saati uygulaması yok).</summary>
public static class Takvim
{
    private static readonly TimeSpan Fark = TimeSpan.FromHours(3);
    public static DateOnly Gun(DateTime utc) => DateOnly.FromDateTime(utc + Fark);
    public static DateOnly Bugun(TimeProvider saat) => Gun(saat.GetUtcNow().UtcDateTime);
    public static DateTime GunBasiUtc(DateOnly gun) => DateTime.SpecifyKind(gun.ToDateTime(TimeOnly.MinValue) - Fark, DateTimeKind.Utc);
}
