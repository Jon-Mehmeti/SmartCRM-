
using System.ComponentModel.DataAnnotations;

namespace SmartCRM.API.Models
{
    public class Activity
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        [Required]
        [MaxLength(30)]
        public string Type { get; set; } = "Task";

        [MaxLength(30)]
        public string Status { get; set; } = "Pending";

        public DateTime DueDate { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public int? BusinessId { get; set; }

        public Business? Business { get; set; }
    }
}
