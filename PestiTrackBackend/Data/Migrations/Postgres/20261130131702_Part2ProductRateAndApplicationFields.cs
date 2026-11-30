using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PestiTrackBackend.Data.Migrations.Postgres
{
    /// <inheritdoc />
    public partial class Part2ProductRateAndApplicationFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Description",
                table: "Products");


            migrationBuilder.RenameColumn(
                name: "ApplicationDateUtc",
                table: "PesticideApplications",
                newName: "TreatmentDateUtc");

            migrationBuilder.RenameIndex(
                name: "IX_PesticideApplications_FarmId_Status_ApplicationDateUtc",
                table: "PesticideApplications",
                newName: "IX_PesticideApplications_FarmId_Status_TreatmentDateUtc");

            migrationBuilder.RenameIndex(
                name: "IX_PesticideApplications_FarmId_ApplicationDateUtc",
                table: "PesticideApplications",
                newName: "IX_PesticideApplications_FarmId_TreatmentDateUtc");

            // Renamed (not dropped) so existing registered rates survive.
            migrationBuilder.RenameColumn(
                name: "MaxApplicationRate",
                table: "Products",
                newName: "Rate");

            migrationBuilder.RenameColumn(
                name: "MaxApplicationRateUnit",
                table: "Products",
                newName: "RateUnit");

            // Backfill rows that had no registered rate/unit, and
            // normalise units to the two allowed values before the
            // columns become required.
            migrationBuilder.Sql("UPDATE \"Products\" SET \"Rate\" = 0 WHERE \"Rate\" IS NULL; " +
                "UPDATE \"Products\" SET \"RateUnit\" = CASE WHEN LOWER(\"RateUnit\") = 'l/ha' THEN 'L/ha' WHEN LOWER(\"RateUnit\") = 'kg/ha' THEN 'Kg/ha' ELSE 'L/ha' END;");

            migrationBuilder.AlterColumn<decimal>(
                name: "Rate",
                table: "Products",
                type: "numeric(18,4)",
                precision: 18,
                scale: 4,
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "numeric(18,4)",
                oldPrecision: 18,
                oldScale: 4,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "RateUnit",
                table: "Products",
                type: "character varying(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(50)",
                oldMaxLength: 50,
                oldNullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "FieldCropId",
                table: "PesticideApplications",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");

            migrationBuilder.AddColumn<string>(
                name: "ActiveIngredient",
                table: "PesticideApplications",
                type: "character varying(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AuthorizerName",
                table: "PesticideApplications",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "EndTime",
                table: "PesticideApplications",
                type: "time without time zone",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "HarvestIntervalDays",
                table: "PesticideApplications",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "HectareDosage",
                table: "PesticideApplications",
                type: "numeric(18,3)",
                precision: 18,
                scale: 3,
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "PermittedHarvestDate",
                table: "PesticideApplications",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "PlotAreaHectares",
                table: "PesticideApplications",
                type: "numeric(18,3)",
                precision: 18,
                scale: 3,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "PlotId",
                table: "PesticideApplications",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "RealHarvestDate",
                table: "PesticideApplications",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SafetyInstruction",
                table: "PesticideApplications",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "StartTime",
                table: "PesticideApplications",
                type: "time without time zone",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Volume",
                table: "PesticideApplications",
                type: "numeric(18,3)",
                precision: 18,
                scale: 3,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_PesticideApplications_PlotId",
                table: "PesticideApplications",
                column: "PlotId");

            migrationBuilder.AddForeignKey(
                name: "FK_PesticideApplications_Plots_PlotId",
                table: "PesticideApplications",
                column: "PlotId",
                principalTable: "Plots",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PesticideApplications_Plots_PlotId",
                table: "PesticideApplications");

            migrationBuilder.DropIndex(
                name: "IX_PesticideApplications_PlotId",
                table: "PesticideApplications");


            migrationBuilder.DropColumn(
                name: "ActiveIngredient",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "AuthorizerName",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "EndTime",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "HarvestIntervalDays",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "HectareDosage",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "PermittedHarvestDate",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "PlotAreaHectares",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "PlotId",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "RealHarvestDate",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "SafetyInstruction",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "StartTime",
                table: "PesticideApplications");

            migrationBuilder.DropColumn(
                name: "Volume",
                table: "PesticideApplications");

            migrationBuilder.RenameColumn(
                name: "TreatmentDateUtc",
                table: "PesticideApplications",
                newName: "ApplicationDateUtc");

            migrationBuilder.RenameIndex(
                name: "IX_PesticideApplications_FarmId_TreatmentDateUtc",
                table: "PesticideApplications",
                newName: "IX_PesticideApplications_FarmId_ApplicationDateUtc");

            migrationBuilder.RenameIndex(
                name: "IX_PesticideApplications_FarmId_Status_TreatmentDateUtc",
                table: "PesticideApplications",
                newName: "IX_PesticideApplications_FarmId_Status_ApplicationDateUtc");

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "Products",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "Rate",
                table: "Products",
                type: "numeric(18,4)",
                precision: 18,
                scale: 4,
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "numeric(18,4)",
                oldPrecision: 18,
                oldScale: 4);

            migrationBuilder.AlterColumn<string>(
                name: "RateUnit",
                table: "Products",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "character varying(50)",
                oldMaxLength: 50);

            migrationBuilder.RenameColumn(
                name: "Rate",
                table: "Products",
                newName: "MaxApplicationRate");

            migrationBuilder.RenameColumn(
                name: "RateUnit",
                table: "Products",
                newName: "MaxApplicationRateUnit");

            migrationBuilder.AlterColumn<Guid>(
                name: "FieldCropId",
                table: "PesticideApplications",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);
        }
    }
}
