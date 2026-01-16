# Cricket Scorecard Application

A comprehensive cricket scorecard management system built with PHP, MySQL, and modern web technologies. Features separate interfaces for public viewing and administrative management.

## Features

### User Interface (View Only)
- 🏏 Live cricket scorecard with auto-refresh (every 10 seconds)
- 📊 Detailed batting statistics (runs, balls, 4s, 6s, strike rate)
- 🎯 Bowling statistics (overs, maidens, runs, wickets, economy rate)
- 📉 Fall of wickets timeline
- 📱 Responsive design for mobile and desktop
- 🎨 Modern cricket-themed UI with gradient backgrounds

### Admin Panel
- 🔐 Secure login system
- ✏️ Complete match management (create, update, delete)
- 👤 Batsman statistics management with dismissal details
- 🎳 Bowler statistics management with automatic calculations
- 📍 Fall of wickets tracking
- 🔄 Real-time preview of changes
- 📋 Full CRUD operations for all entities

## Technology Stack

- **Backend**: PHP 7.4+
- **Database**: MySQL 5.7+
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **API**: RESTful architecture
- **Design**: Modern gradient UI with Inter font family

## Installation

### Prerequisites
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web server (Apache/Nginx) or PHP built-in server
- Modern web browser

### Setup Instructions

1. **Clone or Download** the project to your web server directory

2. **Import Database**
   ```bash
   mysql -u root -p < database.sql
   ```
   This will create the `cricket_scorecard` database with sample data.

3. **Configure Database Connection**
   Edit `config.php` if your database credentials differ:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_USER', 'root');
   define('DB_PASS', '');
   define('DB_NAME', 'cricket_scorecard');
   ```

4. **Start Web Server**
   
   **Option A: Using PHP Built-in Server**
   ```bash
   cd "path/to/Kavitha - Scorecard"
   php -S localhost:8000
   ```
   
   **Option B: Using XAMPP/WAMP**
   - Place the project folder in `htdocs` or `www` directory
   - Access via `http://localhost/Kavitha - Scorecard/`

5. **Access the Application**
   - **User Scorecard**: `http://localhost:8000/index.html`
   - **Admin Panel**: `http://localhost:8000/admin/login.html`

## Default Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

> ⚠️ **Important**: Change these credentials in production by updating the `admin_users` table.

## Project Structure

```
Kavitha - Scorecard/
├── index.html              # User scorecard interface
├── config.php              # Database configuration
├── database.sql            # Database schema and sample data
├── api/                    # RESTful API endpoints
│   ├── match.php          # Match CRUD operations
│   ├── batsmen.php        # Batsman statistics API
│   ├── bowlers.php        # Bowler statistics API
│   ├── fall_of_wickets.php # Fall of wickets API
│   └── auth.php           # Authentication API
├── css/
│   └── style.css          # User interface styles
├── js/
│   └── scorecard.js       # User interface JavaScript
└── admin/                 # Admin panel
    ├── login.html         # Admin login page
    ├── dashboard.html     # Admin dashboard
    ├── css/
    │   └── admin.css      # Admin panel styles
    └── js/
        ├── login.js       # Login functionality
        └── admin.js       # Dashboard functionality
```

## API Endpoints

### Match API (`api/match.php`)
- `GET` - Retrieve current match
- `POST` - Create new match
- `PUT` - Update match details
- `DELETE` - Remove match

### Batsmen API (`api/batsmen.php`)
- `GET ?match_id={id}&team={name}` - Get batsmen for a team
- `POST` - Add batsman
- `PUT` - Update batsman statistics
- `DELETE ?id={id}` - Remove batsman

### Bowlers API (`api/bowlers.php`)
- `GET ?match_id={id}&team={name}` - Get bowlers for a team
- `POST` - Add bowler
- `PUT` - Update bowler statistics
- `DELETE ?id={id}` - Remove bowler

### Fall of Wickets API (`api/fall_of_wickets.php`)
- `GET ?match_id={id}&team={name}` - Get wickets for a team
- `POST` - Add wicket
- `PUT` - Update wicket details
- `DELETE ?id={id}` - Remove wicket

### Authentication API (`api/auth.php`)
- `POST` - Admin login
- `GET` - Check authentication status
- `DELETE` - Logout

## Usage Guide

### For Viewers (Public)
1. Open `index.html` in a web browser
2. View live match scores and statistics
3. Switch between Batting, Bowling, and Fall of Wickets tabs
4. The scorecard auto-refreshes every 10 seconds

### For Administrators
1. Navigate to `admin/login.html`
2. Login with admin credentials
3. **Update Match Details**: Edit team scores, overs, and match status
4. **Manage Batsmen**: Add/edit batsman statistics including runs, balls, dismissals
5. **Manage Bowlers**: Add/edit bowler statistics with automatic economy rate calculation
6. **Track Wickets**: Record fall of wickets with runs and overs
7. Click "View Scorecard" to preview changes in real-time

## Features in Detail

### Automatic Calculations
- **Strike Rate**: Automatically calculated as (runs/balls) × 100
- **Economy Rate**: Automatically calculated as runs/overs
- **Real-time Updates**: Changes in admin panel reflect immediately on user view

### Data Validation
- Required field validation
- Numeric range validation (wickets 0-10, etc.)
- Proper data types for all inputs

### Security Features
- Session-based authentication
- CORS headers for API security
- Prepared statements to prevent SQL injection
- Input sanitization

## Customization

### Changing Colors
Edit `css/style.css` and `admin/css/admin.css` to modify the color scheme:
```css
/* Main gradient background */
background: linear-gradient(135deg, #0f4c2c 0%, #1a7a4a 50%, #0f4c2c 100%);

/* Accent color */
color: #ffd700;
```

### Adding New Fields
1. Update database schema in `database.sql`
2. Modify API endpoints to handle new fields
3. Update HTML forms and JavaScript functions

## Troubleshooting

### Database Connection Error
- Verify MySQL is running
- Check credentials in `config.php`
- Ensure database exists: `SHOW DATABASES;`

### API Not Working
- Check PHP error logs
- Verify file permissions
- Ensure CORS headers are not blocked

### Auto-refresh Not Working
- Check browser console for JavaScript errors
- Verify API endpoints are accessible
- Check network tab for failed requests

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## License

This project is open source and available for educational purposes.

## Support

For issues or questions, please check the troubleshooting section or review the code comments for detailed explanations.

---

**Developed with ❤️ for cricket enthusiasts**
