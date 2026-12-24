using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using SmartCRM.API.Data;

#nullable disable

namespace SmartCRM.API.Migrations;

[DbContext(typeof(ApplicationDbContext))]
[Migration("20261223203841_InitialCreate")]
partial class _20261223203841_InitialCreate
{
    protected override void BuildTargetModel(ModelBuilder modelBuilder)
    {
#pragma warning disable 612, 618
        modelBuilder
            .HasAnnotation("ProductVersion", "11.0.1")
            .HasAnnotation("Relational:MaxIdentifierLength", 64);

        MySqlModelBuilderExtensions.AutoIncrementColumns(modelBuilder);

        modelBuilder.Entity("SmartCRM.API.Models.Business", b =>
            {
                var id = b.Property<int>("Id")
                    .ValueGeneratedOnAdd()
                    .HasColumnType("int");

                MySqlPropertyBuilderExtensions.UseMySqlIdentityColumn(id);

                b.Property<DateTime>("CreatedAt")
                    .HasColumnType("datetime(6)");

                b.Property<string>("FiscalNumber")
                    .HasMaxLength(50)
                    .HasColumnType("varchar(50)");

                b.Property<string>("Municipality")
                    .HasMaxLength(100)
                    .HasColumnType("varchar(100)");

                b.Property<string>("Name")
                    .IsRequired()
                    .HasMaxLength(150)
                    .HasColumnType("varchar(150)");

                b.Property<string>("Sector")
                    .HasMaxLength(100)
                    .HasColumnType("varchar(100)");

                b.Property<string>("Status")
                    .IsRequired()
                    .HasMaxLength(30)
                    .HasColumnType("varchar(30)");

                b.HasKey("Id");

                b.ToTable("Businesses");
            });

        modelBuilder.Entity("SmartCRM.API.Models.Contact", b =>
            {
                var id = b.Property<int>("Id")
                    .ValueGeneratedOnAdd()
                    .HasColumnType("int");

                MySqlPropertyBuilderExtensions.UseMySqlIdentityColumn(id);

                b.Property<int>("BusinessId")
                    .HasColumnType("int");

                b.Property<string>("Email")
                    .HasMaxLength(150)
                    .HasColumnType("varchar(150)");

                b.Property<string>("FirstName")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("varchar(100)");

                b.Property<string>("LastName")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("varchar(100)");

                b.Property<string>("Phone")
                    .HasMaxLength(30)
                    .HasColumnType("varchar(30)");

                b.Property<string>("Position")
                    .HasMaxLength(100)
                    .HasColumnType("varchar(100)");

                b.HasKey("Id");

                b.HasIndex("BusinessId");

                b.ToTable("Contacts");
            });

        modelBuilder.Entity("SmartCRM.API.Models.Contact", b =>
            {
                b.HasOne("SmartCRM.API.Models.Business", "Business")
                    .WithMany("Contacts")
                    .HasForeignKey("BusinessId")
                    .OnDelete(DeleteBehavior.Cascade)
                    .IsRequired();

                b.Navigation("Business");
            });

        modelBuilder.Entity("SmartCRM.API.Models.Business", b =>
            {
                b.Navigation("Contacts");
            });
#pragma warning restore 612, 618
    }
}
