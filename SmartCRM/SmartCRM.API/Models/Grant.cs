
using System.ComponentModel.DataAnnotations;

namespace SmartCRM.API.Models
{
    public class Grant
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(150)]
        public string? FundingOrganization { get; set; }

        [MaxLength(500)]
        public string? Description { get; set; }

        [Range(0, 999999999)]
        public decimal Amount { get; set; }

        public DateTime? ApplicationDeadline { get; set; }

        [MaxLength(30)]
        public string Status { get; set; } = "Open";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
