# Seed Data

This directory contains JSON files used to seed the database with initial data.

## Running the Seed

```bash
# From the server directory
npm run seed
```

Or automatically after migrations:
```bash
npx prisma migrate reset  # This will reset the DB and run seed
```

## Files

- `comments1.json` - Initial comment data with 16 comments from various authors

## Notes

- Users are automatically created from comment authors if they don't exist
- Email format: `{authorname}@example.com` (lowercase)
- All comments are assigned to `videoId: 'default-video'` since the JSON doesn't include video IDs
