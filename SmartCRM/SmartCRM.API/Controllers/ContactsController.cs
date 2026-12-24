
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartCRM.API.Data;
using SmartCRM.API.Models;

namespace SmartCRM.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ContactsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ContactsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Contact>>> GetContacts()
        {
            var contacts = await _context.Contacts
                .Include(c => c.Business)
                .AsNoTracking()
                .ToListAsync();

            return Ok(contacts);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Contact>> GetContact(int id)
        {
            var contact = await _context.Contacts
                .Include(c => c.Business)
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Id == id);

            if (contact == null)
                return NotFound(new { message = "Kontakti nuk u gjet." });

            return Ok(contact);
        }

        [HttpPost]
        public async Task<ActionResult<Contact>> CreateContact(Contact contact)
        {
            var businessExists = await _context.Businesses
                .AnyAsync(b => b.Id == contact.BusinessId);

            if (!businessExists)
                return BadRequest(new { message = "Biznesi i zgjedhur nuk ekziston." });

            _context.Contacts.Add(contact);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetContact),
                new { id = contact.Id },
                contact
            );
        }
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateContact(int id, Contact updatedContact)
        {
            if (id != updatedContact.Id)
                return BadRequest(new { message = "ID nuk përputhet." });

            var contact = await _context.Contacts.FindAsync(id);

            if (contact == null)
                return NotFound(new { message = "Kontakti nuk u gjet." });

            var businessExists = await _context.Businesses
                .AnyAsync(b => b.Id == updatedContact.BusinessId);

            if (!businessExists)
                return BadRequest(new { message = "Biznesi i zgjedhur nuk ekziston." });

            contact.FirstName = updatedContact.FirstName;
            contact.LastName = updatedContact.LastName;
            contact.Email = updatedContact.Email;
            contact.Phone = updatedContact.Phone;
            contact.Position = updatedContact.Position;
            contact.BusinessId = updatedContact.BusinessId;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteContact(int id)
        {
            var contact = await _context.Contacts.FindAsync(id);

            if (contact == null)
                return NotFound(new { message = "Kontakti nuk u gjet." });

            _context.Contacts.Remove(contact);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
