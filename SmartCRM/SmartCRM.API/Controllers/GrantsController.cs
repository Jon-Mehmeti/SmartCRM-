using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCRM.API.Data;
using SmartCRM.API.Models;

namespace SmartCRM.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GrantsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public GrantsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Grant>>> GetGrants()
        {
            var grants = await _context.Grants
                .AsNoTracking()
                .OrderBy(g => g.ApplicationDeadline)
                .ToListAsync();

            return Ok(grants);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Grant>> GetGrant(int id)
        {
            var grant = await _context.Grants
                .AsNoTracking()
                .FirstOrDefaultAsync(g => g.Id == id);

            if (grant == null)
                return NotFound(new { message = "Granti nuk u gjet." });

            return Ok(grant);
        }

        [HttpPost]
        public async Task<ActionResult<Grant>> CreateGrant(Grant grant)
        {
            _context.Grants.Add(grant);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetGrant),
                new { id = grant.Id },
                grant
            );
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateGrant(int id, Grant updatedGrant)
        {
            if (id != updatedGrant.Id)
                return BadRequest(new { message = "ID nuk përputhet." });

            var grant = await _context.Grants.FindAsync(id);

            if (grant == null)
                return NotFound(new { message = "Granti nuk u gjet." });

            grant.Title = updatedGrant.Title;
            grant.FundingOrganization = updatedGrant.FundingOrganization;
            grant.Description = updatedGrant.Description;
            grant.Amount = updatedGrant.Amount;
            grant.ApplicationDeadline = updatedGrant.ApplicationDeadline;
            grant.Status = updatedGrant.Status;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteGrant(int id)
        {
            var grant = await _context.Grants.FindAsync(id);

            if (grant == null)
                return NotFound(new { message = "Granti nuk u gjet." });

            _context.Grants.Remove(grant);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
