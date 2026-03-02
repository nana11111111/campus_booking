require("dotenv").config();
const pool = require("./config/db");

async function seedUsers() {
  try {
    console.log("🌱 Starting user seeding...\n");

    // Create users table if it doesn't exist
    console.log("📋 Creating users table...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        external_id VARCHAR(255) UNIQUE,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ Users table created or already exists\n");

    // Sample seed users
    const users = [
      {
        external_id: "admin-001",
        name: "Admin User",
        email: "admin@campus.local",
        role: "admin"
      },
      {
        external_id: "student-001",
        name: "Jane Student",
        email: "jane.student@campus.local",
        role: "user"
      }
    ];

    console.log("👤 Seeding users...");
    let addedCount = 0;
    for (const user of users) {
      try {
        const checkResult = await pool.query(
          "SELECT id FROM users WHERE email = $1",
          [user.email]
        );

        if (checkResult.rows.length === 0) {
          const result = await pool.query(
            `INSERT INTO users (external_id, name, email, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role;`,
            [user.external_id, user.name, user.email, user.role]
          );
          console.log(`  ✅ Added: ${result.rows[0].name} <${result.rows[0].email}> [${result.rows[0].role}] (ID: ${result.rows[0].id})`);
          addedCount++;
        } else {
          console.log(`  ℹ️  Skipped: ${user.email} (already exists)`);
        }
      } catch (err) {
        console.error(`  ❌ Error adding user ${user.email}:`, err.message);
      }
    }

    console.log(`\n✅ User seeding completed! ${addedCount} new user(s) added.\n`);
  } catch (err) {
    console.error("❌ User seeding failed:", err.message);
    throw err;
  }
}

async function seedFacilities() {
  try {
    console.log("🌱 Starting facility seeding...\n");

    // Create facilities table if it doesn't exist
    console.log("📋 Creating facilities table...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS facilities (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        location VARCHAR(255),
        capacity INT,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Add description column if it doesn't exist
    try {
      await pool.query(`
        ALTER TABLE facilities ADD COLUMN IF NOT EXISTS description TEXT;
      `);
    } catch (err) {
      if (!err.message.includes("already exists")) {
        console.log("ℹ️  Description column check: ", err.message);
      }
    }

    console.log("✅ Facilities table created or already exists\n");

    // Create bookings table if it doesn't exist
    console.log("📋 Creating bookings table...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        facility_id INT NOT NULL REFERENCES facilities(id),
        user_id INT NOT NULL REFERENCES users(id),
        date DATE NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        status VARCHAR(50) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ Bookings table created or already exists\n");

    // Sample facilities data
    const facilities = [
      {
        name: "Engineering Lab",
        location: "Building A, Room 101",
        capacity: 30,
        description: "State-of-the-art engineering laboratory with advanced equipment"
      },
      {
        name: "Conference Room",
        location: "Building B, Floor 2",
        capacity: 20,
        description: "Professional conference room with video conferencing setup"
      },
      {
        name: "Study Hall",
        location: "Central Library, Ground Floor",
        capacity: 50,
        description: "Quiet study space for individual and group work"
      },
      {
        name: "Computer Lab",
        location: "IT Building, Room 205",
        capacity: 40,
        description: "Computer lab with 40 high-performance workstations"
      }
    ];

    // Insert or skip facilities
    console.log("📚 Seeding facilities...");
    let addedCount = 0;
    for (const facility of facilities) {
      try {
        // Check if facility already exists
        const checkResult = await pool.query(
          "SELECT id FROM facilities WHERE name = $1",
          [facility.name]
        );

        if (checkResult.rows.length === 0) {
          const result = await pool.query(
            `INSERT INTO facilities (name, location, capacity, description) 
             VALUES ($1, $2, $3, $4) 
             RETURNING id, name;`,
            [facility.name, facility.location, facility.capacity, facility.description]
          );

          console.log(`  ✅ Added: ${facility.name} (ID: ${result.rows[0].id})`);
          addedCount++;
        } else {
          console.log(`  ℹ️  Skipped: ${facility.name} (already exists)`);
        }
      } catch (err) {
        console.error(`  ❌ Error adding ${facility.name}:`, err.message);
      }
    }

    // Display all facilities
    console.log("\n📊 Facilities in database:");
    const { rows } = await pool.query(
      "SELECT id, name, location, capacity FROM facilities ORDER BY id"
    );

    if (rows.length === 0) {
      console.log("  ⚠️  No facilities found");
    } else {
      console.log(`\n  Total: ${rows.length} facilities\n`);
      rows.forEach((f) => {
        console.log(`  [ID: ${f.id}] ${f.name}`);
        console.log(`      📍 Location: ${f.location}`);
        console.log(`      👥 Capacity: ${f.capacity} people\n`);
      });
    }

    console.log("✅ Seeding completed successfully!");
    console.log(`🎉 ${addedCount} new facilities added\n`);
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
    throw err;
  }
}

async function seedAll() {
  await seedUsers();
  await seedFacilities();
}

// Export for use as a module
module.exports = { seedAll, seedUsers, seedFacilities };

// Run directly if called as a script
if (require.main === module) {
  seedAll().then(() => process.exit(0)).catch(() => process.exit(1));
}
