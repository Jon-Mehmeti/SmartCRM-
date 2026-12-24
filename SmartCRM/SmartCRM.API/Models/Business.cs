
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace SmartCRM.API.Models
{
    public class Business
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(50)]
        public string? FiscalNumber { get; set; }

        [MaxLength(100)]
        public string? Municipality { get; set; }

        [MaxLength(100)]
        public string? Sector { get; set; }

        [MaxLength(30)]
        public string Status { get; set; } = "Potential";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [JsonIgnore]
        public ICollection<Contact> Contacts { get; set; }
            = new List<Contact>();
    }
}
