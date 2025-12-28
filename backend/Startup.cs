using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

public class Startup
{
    public Startup(IConfiguration configuration)
    {
        Configuration = configuration;
    }

    public IConfiguration Configuration { get; }

    // This method gets called by the runtime. Use this method to add services to the container.
    public void ConfigureServices(IServiceCollection services)
    {
        services.AddControllers();
        // Allow requests from the frontend dev server
        services.AddCors(options =>
        {
            options.AddPolicy(name: "AllowFrontend",
                builder =>
                {
                    builder.WithOrigins("http://localhost:4200")
                           .AllowAnyHeader()
                           .AllowAnyMethod();
                });
        });
        // Add other services here if needed (e.g., AddDbContext, AddCors, AddSwagger)
    }

    // This method gets called by the runtime. Use this method to configure the HTTP request pipeline.
    public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
    {
        if (env.IsDevelopment())
        {
            app.UseDeveloperExceptionPage();
        }
        // Serve default file (index.html) and static files from wwwroot
        app.UseDefaultFiles();
        app.UseStaticFiles();

        app.UseRouting();

        // Use configured CORS policy
        app.UseCors("AllowFrontend");

        app.UseEndpoints(endpoints =>
        {
            endpoints.MapControllers();
        });
    }
}
