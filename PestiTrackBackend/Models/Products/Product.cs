
namespace PestiTrackBackend.Models.Products;

public sealed class Product
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Name { get; set; } = string.Empty;

    public string? ActiveIngredient { get; set; }

    public string? Manufacturer { get; set; }

    public string? RegistrationNumber { get; set; }

    public string? Formulation { get; set; }

    public string? Concentration { get; set; }

    public string? HazardClass { get; set; }

    public string? SignalWord { get; set; }

    public DateOnly? RegistrationExpiryDate { get; set; }

    public int? PreHarvestIntervalDays { get; set; }

    public int? ReEntryIntervalHours { get; set; }

    public decimal Rate { get; set; }

    public string RateUnit { get; set; } = string.Empty;

    public decimal? MaxWindSpeedMetersPerSecond { get; set; }

    public string? LabelNotes { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public static class ProductRateUnits
{
    public const string LitersPerHectare = "L/ha";
    public const string KilogramsPerHectare = "Kg/ha";

    public static readonly string[] All =
    [
        LitersPerHectare,
        KilogramsPerHectare
    ];

    public static bool IsValid(string? value) =>
        value is not null &&
        All.Contains(value, StringComparer.Ordinal);
}
