
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCRM.API.Data;
using SmartCRM.API.Models;

namespace SmartCRM.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ActivitiesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ActivitiesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Activity>>> GetActivities()
        {
            var activities = await _context.Activities
                .Include(a => a.Business)
                .AsNoTracking()
                .OrderBy(a => a.DueDate)
                .ToListAsync();

            return Ok(activities);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Activity>> GetActivity(int id)
        {
            var activity = await _context.Activities
                .Include(a => a.Business)
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.Id == id);

            if (activity == null)
                return NotFound(new { message = "Aktiviteti nuk u gjet." });

            return Ok(activity);
        }

        [HttpPost]
        public async Task<ActionResult<Activity>> CreateActivity(Activity activity)
        {
            if (activity.BusinessId.HasValue)
            {
                var businessExists = await _context.Businesses
                    .AnyAsync(b => b.Id == activity.BusinessId.Value);

                if (!businessExists)
                    return BadRequest(new { message = "Biznesi i zgjedhur nuk ekziston." });
            }

            _context.Activities.Add(activity);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetActivity),
                new { id = activity.Id },
                activity
            );
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateActivity(int id, Activity updatedActivity)
        {
            if (id != updatedActivity.Id)
                return BadRequest(new { message = "ID nuk përputhet." });

            var activity = await _context.Activities.FindAsync(id);

            if (activity == null)
                return NotFound(new { message = "Aktiviteti nuk u gjet." });

            if (updatedActivity.BusinessId.HasValue)
            {
                var businessExists = await _context.Businesses
                    .AnyAsync(b => b.Id == updatedActivity.BusinessId.Value);

                if (!businessExists)
                    return BadRequest(new { message = "Biznesi i zgjedhur nuk ekziston." });
            }

            activity.Title = updatedActivity.Title;
            activity.Description = updatedActivity.Description;
            activity.Type = updatedActivity.Type;
            activity.Status = updatedActivity.Status;
            activity.DueDate = updatedActivity.DueDate;
            activity.BusinessId = updatedActivity.BusinessId;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteActivity(int id)
        {
            var activity = await _context.Activities.FindAsync(id);

            if (activity == null)
                return NotFound(new { message = "Aktiviteti nuk u gjet." });

            _context.Activities.Remove(activity);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
