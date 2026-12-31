using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MysteryKargo.Api.Veri.Migrations
{
    /// <inheritdoc />
    public partial class IlkKurulum : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Kargolar",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    TakipNo = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    Gonderen = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Alici = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    CikisSehri = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    VarisSehri = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    AgirlikKg = table.Column<decimal>(type: "decimal(8,2)", precision: 8, scale: 2, nullable: false),
                    Durum = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    OlusturmaUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    TahminiTeslim = table.Column<DateOnly>(type: "date", nullable: false),
                    TeslimUtc = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Kargolar", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "KargoHareketleri",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    KargoId = table.Column<int>(type: "int", nullable: false),
                    Durum = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Konum = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    ZamanUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KargoHareketleri", x => x.Id);
                    table.ForeignKey(
                        name: "FK_KargoHareketleri_Kargolar_KargoId",
                        column: x => x.KargoId,
                        principalTable: "Kargolar",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_KargoHareketleri_KargoId",
                table: "KargoHareketleri",
                column: "KargoId");

            migrationBuilder.CreateIndex(
                name: "IX_Kargolar_Durum_TahminiTeslim",
                table: "Kargolar",
                columns: new[] { "Durum", "TahminiTeslim" });

            migrationBuilder.CreateIndex(
                name: "IX_Kargolar_OlusturmaUtc",
                table: "Kargolar",
                column: "OlusturmaUtc");

            migrationBuilder.CreateIndex(
                name: "IX_Kargolar_TakipNo",
                table: "Kargolar",
                column: "TakipNo",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "KargoHareketleri");

            migrationBuilder.DropTable(
                name: "Kargolar");
        }
    }
}
