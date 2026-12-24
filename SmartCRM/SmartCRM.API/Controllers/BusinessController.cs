
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCRM.API.Data;
using SmartCRM.API.Models;

namespace SmartCRM.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BusinessController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public BusinessController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Business>>> GetBusinesses()
        {
            var businesses = await _context.Businesses
                .AsNoTracking()
                .ToListAsync();

            return Ok(businesses);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Business>> GetBusiness(int id)
        {
            var business = await _context.Businesses
                .AsNoTracking()
                .FirstOrDefaultAsync(b => b.Id == id);

            if (business == null)
                return NotFound(new { message = "Biznesi nuk u gjet." });

            return Ok(business);
        }

        [HttpPost]
        public async Task<ActionResult<Business>> CreateBusiness(Business business)
        {
            _context.Businesses.Add(business);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetBusiness),
                new { id = business.Id },
                business
            );
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateBusiness(int id, Business updatedBusiness)
        {
            if (id != updatedBusiness.Id)
                return BadRequest(new { message = "ID nuk përputhet." });

            var business = await _context.Businesses.FindAsync(id);

            if (business == null)
                return NotFound(new { message = "Biznesi nuk u gjet." });

            business.Name = updatedBusiness.Name;
            business.FiscalNumber = updatedBusiness.FiscalNumber;
            business.Municipality = updatedBusiness.Municipality;
            business.Sector = updatedBusiness.Sector;
            business.Status = updatedBusiness.Status;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBusiness(int id)
        {
            var business = await _context.Businesses.FindAsync(id);

            if (business == null)
                return NotFound(new { message = "Biznesi nuk u gjet." });

            _context.Businesses.Remove(business);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
