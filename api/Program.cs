using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using MysteryKargo.Api;
using MysteryKargo.Api.Veri;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<KargoDbContext>(o => o.UseSqlServer(
    builder.Configuration.GetConnectionString("Kargo")
        ?? throw new InvalidOperationException("ConnectionStrings__Kargo tanımlı değil. README'deki adımlara bak."),
    sql => sql.EnableRetryOnFailure()));
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false)));
builder.Services.AddValidation();
builder.Services.AddProblemDetails();

var app = builder.Build();
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseDefaultFiles(); // Docker sürümünde arayüz de buradan sunulur
app.UseStaticFiles();
app.MapKargoUclari();

if (!app.Environment.IsEnvironment("Test"))
{
    await using var kapsam = app.Services.CreateAsyncScope();
    var db = kapsam.ServiceProvider.GetRequiredService<KargoDbContext>();
    await db.Database.MigrateAsync();
    await OrnekVeri.YukleAsync(db, TimeProvider.System, Path.Combine(AppContext.BaseDirectory, "ornek-veri", "kargolar.json"));
}

app.Run();

public partial class Program;
