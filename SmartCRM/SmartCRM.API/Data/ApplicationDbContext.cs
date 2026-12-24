
using Microsoft.EntityFrameworkCore;
using SmartCRM.API.Models;

namespace SmartCRM.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(
            DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Business> Businesses { get; set; }

        public DbSet<Contact> Contacts { get; set; }

        public DbSet<Activity> Activities { get; set; }

        public DbSet<Grant> Grants { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Business>()
                .HasMany(b => b.Contacts)
                .WithOne(c => c.Business)
                .HasForeignKey(c => c.BusinessId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Business>()
                .HasMany<Activity>()
                .WithOne(a => a.Business)
                .HasForeignKey(a => a.BusinessId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}
