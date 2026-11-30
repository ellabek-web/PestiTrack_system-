using PestiTrackBackend.Models.Crops;
using PestiTrackBackend.Models.Farms;
using PestiTrackBackend.Models.Identity;
using PestiTrackBackend.Models.Weather;
using PestiTrackBackend.Models.Workers;

namespace PestiTrackBackend.Models.Applications;

public sealed class PesticideApplication
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid FarmId { get; set; }

    public Guid FieldId { get; set; }

    // Legacy link to a planted crop assignment. New applications link a
    // Plot instead; the API derives this best-effort from the plot's crop
    // when a matching assignment exists, otherwise it stays null.
    public Guid? FieldCropId { get; set; }

    public Guid? PlotId { get; set; }

    public Guid WorkerId { get; set; }

    public DateTime TreatmentDateUtc { get; set; }

    public TimeOnly? StartTime { get; set; }

    public TimeOnly? EndTime { get; set; }

    public string TargetPest { get; set; } = string.Empty;

    public string? ActiveIngredient { get; set; }

    public decimal? HectareDosage { get; set; }

    public decimal? Volume { get; set; }

    public int? HarvestIntervalDays { get; set; }

    public DateOnly? PermittedHarvestDate { get; set; }

    public DateOnly? RealHarvestDate { get; set; }

    public string? SafetyInstruction { get; set; }

    public string? AuthorizerName { get; set; }

    public decimal? PlotAreaHectares { get; set; }

    public string ApplicationMethod { get; set; } = string.Empty;

    public string? Equipment { get; set; }

    public decimal AreaTreatedHectares { get; set; }

    public Guid? WeatherRecordId { get; set; }

    public string? WeatherCondition { get; set; }

    public string? Notes { get; set; }

    public PesticideApplicationStatus Status { get; set; }
        = PesticideApplicationStatus.Draft;

    public Guid CreatedByUserId { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public Farm Farm { get; set; } = null!;

    public Field Field { get; set; } = null!;

    public FieldCrop? FieldCrop { get; set; }

    public Plot? Plot { get; set; }

    public Worker Worker { get; set; } = null!;

    public WeatherRecord? WeatherRecord { get; set; }

    public ApplicationUser CreatedByUser { get; set; } = null!;

    public ICollection<PesticideApplicationProduct> Products { get; set; }
        = new List<PesticideApplicationProduct>();
}
