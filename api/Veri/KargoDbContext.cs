using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace MysteryKargo.Api.Veri;

public class KargoDbContext(DbContextOptions<KargoDbContext> options) : DbContext(options)
{
    public DbSet<Kargo> Kargolar => Set<Kargo>();

    protected override void ConfigureConventions(ModelConfigurationBuilder b)
    {
        // Durumlar tabloda okunabilir metin olarak durur.
        b.Properties<KargoDurumu>().HaveConversion<string>().HaveMaxLength(20);
        b.Properties<decimal>().HavePrecision(8, 2);
        // Veritabanından okunan tarihler UTC olarak işaretlenir, yoksa JSON'da "Z" eki kaybolur.
        b.Properties<DateTime>().HaveConversion<UtcDonusturucu>();
    }

    protected override void OnModelCreating(ModelBuilder m)
    {
        // Aramada I/ı ve İ/i Türkçe kurallarıyla eşleşir. Testlerdeki SQLite bu sıralamayı tanımaz.
        if (Database.IsSqlServer()) m.UseCollation("Turkish_100_CI_AS");

        m.Entity<Kargo>(k =>
        {
            k.ToTable("Kargolar");
            k.Property(x => x.TakipNo).HasMaxLength(12);
            k.Property(x => x.Gonderen).HasMaxLength(100);
            k.Property(x => x.Alici).HasMaxLength(100);
            k.Property(x => x.CikisSehri).HasMaxLength(50);
            k.Property(x => x.VarisSehri).HasMaxLength(50);
            // Aynı kargoyu aynı anda iki kişi ilerletirse ikincisi reddedilir.
            k.Property(x => x.Durum).IsConcurrencyToken();
            k.Ignore(x => x.SonrakiDurum);
            k.HasIndex(x => x.TakipNo).IsUnique();
            k.HasIndex(x => new { x.Durum, x.TahminiTeslim });
            k.HasIndex(x => x.OlusturmaUtc);
            k.HasMany(x => x.Hareketler).WithOne().HasForeignKey(h => h.KargoId);
        });
        m.Entity<KargoHareketi>(h =>
        {
            h.ToTable("KargoHareketleri");
            h.Property(x => x.Konum).HasMaxLength(100);
        });
    }

    private class UtcDonusturucu() : ValueConverter<DateTime, DateTime>(
        d => d.ToUniversalTime(), d => DateTime.SpecifyKind(d, DateTimeKind.Utc));
}
