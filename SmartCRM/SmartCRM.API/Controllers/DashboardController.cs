
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCRM.API.Data;

namespace SmartCRM.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetDashboard()
        {
            var totalBusinesses = await _context.Businesses.CountAsync();

            var totalContacts = await _context.Contacts.CountAsync();

            var totalActivities = await _context.Activities.CountAsync();

            var pendingActivities = await _context.Activities
                .CountAsync(a => a.Status == "Pending");

            var completedActivities = await _context.Activities
                .CountAsync(a => a.Status == "Completed");

            var totalGrants = await _context.Grants.CountAsync();

            var openGrants = await _context.Grants
                .CountAsync(g => g.Status == "Open");

            var recentActivities = await _context.Activities
                .AsNoTracking()
                .OrderByDescending(a => a.CreatedAt)
                .Take(5)
                .Select(a => new
                {
                    a.Id,
                    a.Title,
                    a.Type,
                    a.Status,
                    a.DueDate
                })
                .ToListAsync();

            var dashboard = new
            {
                TotalBusinesses = totalBusinesses,
                TotalContacts = totalContacts,
                TotalActivities = totalActivities,
                PendingActivities = pendingActivities,
                CompletedActivities = completedActivities,
                TotalGrants = totalGrants,
                OpenGrants = openGrants,
                RecentActivities = recentActivities
            };

            return Ok(dashboard);
        }
    }
}
