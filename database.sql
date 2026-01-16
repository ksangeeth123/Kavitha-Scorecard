-- Cricket Scorecard Database Schema
-- Drop database if exists and create new one
DROP DATABASE IF EXISTS cricket_scorecard;
CREATE DATABASE cricket_scorecard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cricket_scorecard;

-- Matches table - stores match information
CREATE TABLE matches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    team1 VARCHAR(100) NOT NULL,
    team2 VARCHAR(100) NOT NULL,
    team1_score INT DEFAULT 0,
    team1_wickets INT DEFAULT 0,
    team1_overs DECIMAL(4,1) DEFAULT 0.0,
    team2_score INT DEFAULT 0,
    team2_wickets INT DEFAULT 0,
    team2_overs DECIMAL(4,1) DEFAULT 0.0,
    venue VARCHAR(200),
    match_date DATE,
    match_status ENUM('upcoming', 'live', 'completed') DEFAULT 'upcoming',
    current_innings INT DEFAULT 1,
    toss_winner VARCHAR(100),
    toss_decision ENUM('bat', 'bowl'),
    match_type VARCHAR(50) DEFAULT 'T20',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Batsmen table - stores batting statistics
CREATE TABLE batsmen (
    id INT PRIMARY KEY AUTO_INCREMENT,
    match_id INT NOT NULL,
    team VARCHAR(100) NOT NULL,
    batsman_name VARCHAR(100) NOT NULL,
    runs INT DEFAULT 0,
    balls INT DEFAULT 0,
    fours INT DEFAULT 0,
    sixes INT DEFAULT 0,
    strike_rate DECIMAL(5,2) DEFAULT 0.00,
    is_out BOOLEAN DEFAULT FALSE,
    dismissal_type VARCHAR(50),
    bowler_name VARCHAR(100),
    fielder_name VARCHAR(100),
    batting_position INT,
    is_on_strike BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Bowlers table - stores bowling statistics
CREATE TABLE bowlers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    match_id INT NOT NULL,
    team VARCHAR(100) NOT NULL,
    bowler_name VARCHAR(100) NOT NULL,
    overs DECIMAL(3,1) DEFAULT 0.0,
    maidens INT DEFAULT 0,
    runs_conceded INT DEFAULT 0,
    wickets INT DEFAULT 0,
    economy_rate DECIMAL(4,2) DEFAULT 0.00,
    dots INT DEFAULT 0,
    is_bowling BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Fall of wickets table - tracks when wickets fell
CREATE TABLE fall_of_wickets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    match_id INT NOT NULL,
    team VARCHAR(100) NOT NULL,
    batsman_name VARCHAR(100) NOT NULL,
    runs_at_fall INT NOT NULL,
    overs_at_fall DECIMAL(4,1) NOT NULL,
    wicket_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Partnerships table - tracks batting partnerships
CREATE TABLE partnerships (
    id INT PRIMARY KEY AUTO_INCREMENT,
    match_id INT NOT NULL,
    team VARCHAR(100) NOT NULL,
    batsman1_name VARCHAR(100) NOT NULL,
    batsman1_runs INT DEFAULT 0,
    batsman2_name VARCHAR(100) NOT NULL,
    batsman2_runs INT DEFAULT 0,
    partnership_runs INT DEFAULT 0,
    partnership_balls INT DEFAULT 0,
    is_current BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Admin users table - for authentication
CREATE TABLE admin_users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    full_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL
) ENGINE=InnoDB;

-- Insert default admin user (password: admin123)
INSERT INTO admin_users (username, password, email, full_name) 
VALUES ('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@cricket.com', 'Admin User');

-- Insert sample match data
INSERT INTO matches (team1, team2, team1_score, team1_wickets, team1_overs, team2_score, team2_wickets, team2_overs, venue, match_date, match_status, current_innings, toss_winner, toss_decision, match_type)
VALUES 
('India', 'Australia', 285, 7, 48.2, 110, 2, 20.1, 'Wankhede Stadium, Mumbai', '2026-01-16', 'live', 2, 'India', 'bat', 'ODI');

-- Insert sample batsmen data for India
INSERT INTO batsmen (match_id, team, batsman_name, runs, balls, fours, sixes, strike_rate, is_out, dismissal_type, bowler_name, batting_position)
VALUES 
(1, 'India', 'Rohit Sharma', 85, 70, 8, 3, 121.43, TRUE, 'caught', 'P. Cummins', 1),
(1, 'India', 'Shubman Gill', 55, 72, 7, 0, 76.39, TRUE, 'bowled', 'M. Starc', 2),
(1, 'India', 'Virat Kohli', 48, 63, 5, 1, 76.19, TRUE, 'lbw', 'A. Zampa', 3),
(1, 'India', 'KL Rahul', 23, 69, 3, 0, 33.33, TRUE, 'caught', 'J. Hazlewood', 4),
(1, 'India', 'Shreyas Iyer', 10, 26, 2, 1, 38.46, TRUE, 'run out', NULL, 5),
(1, 'India', 'Hardik Pandya', 17, 18, 0, 0, 94.44, TRUE, 'caught', 'P. Cummins', 6),
(1, 'India', 'Ravindra Jadeja', 35, 22, 4, 2, 159.09, FALSE, NULL, NULL, 7),
(1, 'India', 'Kuldeep Yadav', 12, 8, 1, 1, 150.00, FALSE, NULL, NULL, 8);

-- Insert sample batsmen data for Australia
INSERT INTO batsmen (match_id, team, batsman_name, runs, balls, fours, sixes, strike_rate, is_out, dismissal_type, bowler_name, batting_position, is_on_strike)
VALUES 
(1, 'Australia', 'David Warner', 45, 38, 6, 2, 118.42, TRUE, 'caught', 'M. Shami', 1, FALSE),
(1, 'Australia', 'Travis Head', 28, 31, 4, 1, 90.32, TRUE, 'bowled', 'J. Bumrah', 2, FALSE),
(1, 'Australia', 'Steve Smith', 25, 42, 2, 0, 59.52, FALSE, NULL, NULL, 3, TRUE),
(1, 'Australia', 'Marnus Labuschagne', 12, 15, 1, 0, 80.00, FALSE, NULL, NULL, 4, FALSE);

-- Insert sample bowlers data for India
INSERT INTO bowlers (match_id, team, bowler_name, overs, maidens, runs_conceded, wickets, economy_rate, dots, is_bowling)
VALUES 
(1, 'India', 'Jasprit Bumrah', 10, 1, 45, 2, 4.50, 35, FALSE),
(1, 'India', 'Mohammed Shami', 10, 1, 45, 2, 4.50, 32, FALSE),
(1, 'India', 'Mohammed Siraj', 8, 0, 39, 0, 4.88, 28, TRUE),
(1, 'India', 'Kuldeep Yadav', 10, 1, 46, 1, 4.60, 30, FALSE),
(1, 'India', 'Ravindra Jadeja', 8, 0, 38, 0, 4.75, 25, FALSE),
(1, 'India', 'Hardik Pandya', 8, 0, 27, 1, 3.38, 22, FALSE);

-- Insert sample bowlers data for Australia
INSERT INTO bowlers (match_id, team, bowler_name, overs, maidens, runs_conceded, wickets, economy_rate)
VALUES 
(1, 'Australia', 'Mitchell Starc', 10, 0, 58, 1, 5.80),
(1, 'Australia', 'Pat Cummins', 10, 1, 52, 2, 5.20),
(1, 'Australia', 'Josh Hazlewood', 10, 2, 45, 1, 4.50),
(1, 'Australia', 'Adam Zampa', 10, 0, 65, 1, 6.50),
(1, 'Australia', 'Glenn Maxwell', 8.2, 0, 55, 2, 6.59);

-- Insert sample fall of wickets data
INSERT INTO fall_of_wickets (match_id, team, batsman_name, runs_at_fall, overs_at_fall, wicket_number)
VALUES 
(1, 'India', 'Shubman Gill', 135, 18.5, 1),
(1, 'India', 'Rohit Sharma', 170, 25.3, 2),
(1, 'India', 'Virat Kohli', 210, 35.2, 3),
(1, 'India', 'KL Rahul', 230, 40.1, 4),
(1, 'India', 'Shreyas Iyer', 245, 43.5, 5),
(1, 'India', 'Hardik Pandya', 260, 46.2, 6),
(1, 'Australia', 'David Warner', 65, 8.4, 1),
(1, 'Australia', 'Travis Head', 95, 14.2, 2);

-- Insert sample partnerships data
INSERT INTO partnerships (match_id, team, batsman1_name, batsman1_runs, batsman2_name, batsman2_runs, partnership_runs, partnership_balls, is_current)
VALUES 
(1, 'India', 'Rohit Sharma', 85, 'Shubman Gill', 55, 135, 112, FALSE),
(1, 'India', 'Rohit Sharma', 30, 'Virat Kohli', 25, 35, 45, FALSE),
(1, 'Australia', 'Steve Smith', 25, 'Marnus Labuschagne', 12, 15, 27, TRUE);

-- Create indexes for better performance
CREATE INDEX idx_match_status ON matches(match_status);
CREATE INDEX idx_batsmen_match ON batsmen(match_id);
CREATE INDEX idx_bowlers_match ON bowlers(match_id);
CREATE INDEX idx_fow_match ON fall_of_wickets(match_id);
CREATE INDEX idx_partnerships_match ON partnerships(match_id);

-- Display success message
SELECT 'Database created successfully!' AS message;
