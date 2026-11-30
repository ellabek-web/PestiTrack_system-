using System.ComponentModel.DataAnnotations;

namespace PestiTrackBackend.DTOs.Applications;

public sealed class UpdatePesticideApplicationRequest
{
    [Required]
    public Guid FieldId { get; set; }

    [Required]
    public Guid PlotId { get; set; }

    [Required]
    public Guid WorkerId { get; set; }

    [Required]
    public DateTime TreatmentDateUtc { get; set; }

    [Required]
    public TimeOnly? StartTime { get; set; }

    [Required]
    public TimeOnly? EndTime { get; set; }

    [Required]
    [StringLength(200)]
    public string TargetPest { get; set; } = string.Empty;

    [Required]
    [StringLength(300)]
    public string ActiveIngredient { get; set; } = string.Empty;

    [Required]
    [Range(typeof(decimal), "0.001", "999999999999999.999")]
    public decimal HectareDosage { get; set; }

    [Required]
    [Range(typeof(decimal), "0.001", "999999999999999.999")]
    public decimal Volume { get; set; }

    [Required]
    [Range(0, 3650)]
    public int HarvestIntervalDays { get; set; }

    public DateOnly? RealHarvestDate { get; set; }

    [Required]
    [StringLength(2000)]
    public string SafetyInstruction { get; set; } = string.Empty;

    [Required]
    [StringLength(200)]
    public string AuthorizerName { get; set; } = string.Empty;

    [StringLength(50)]
    public string? WeatherCondition { get; set; }

    [Required]
    public Guid ProductId { get; set; }

    [Required]
    [Range(typeof(decimal), "0.001", "999999999999999.999")]
    public decimal ApplicationRate { get; set; }

    [Required]
    [StringLength(50)]
    public string RateUnit { get; set; } = string.Empty;
}
