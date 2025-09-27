-- Seed data for development and testing

-- Insert sample admin user (will be created after auth signup)
-- The trigger will automatically create the profile

-- Insert sample polls (requires admin user to be created first)
INSERT INTO polls (id, title, description, creator_id, status, expires_at, is_anonymous, allow_multiple_votes) VALUES
-- Note: Replace 'admin-user-uuid' with actual admin user UUID after signup
('550e8400-e29b-41d4-a716-446655440001', 'Favorite Programming Language', 'Vote for your favorite programming language used in web development', 'admin-user-uuid', 'active', now() + INTERVAL '30 days', false, false),
('550e8400-e29b-41d4-a716-446655440002', 'Best Development Framework', 'Which framework do you prefer for building modern web applications?', 'admin-user-uuid', 'active', now() + INTERVAL '15 days', false, false),
('550e8400-e29b-41d4-a716-446655440003', 'Preferred Code Editor', 'What is your go-to code editor for development?', 'admin-user-uuid', 'active', NULL, true, false);

-- Insert poll options
INSERT INTO poll_options (poll_id, option_text, option_order, color) VALUES
-- Programming Languages Poll
('550e8400-e29b-41d4-a716-446655440001', 'JavaScript', 1, '#F7DF1E'),
('550e8400-e29b-41d4-a716-446655440001', 'TypeScript', 2, '#3178C6'),
('550e8400-e29b-41d4-a716-446655440001', 'Python', 3, '#3776AB'),
('550e8400-e29b-41d4-a716-446655440001', 'Java', 4, '#007396'),
('550e8400-e29b-41d4-a716-446655440001', 'C#', 5, '#239120'),

-- Development Framework Poll
('550e8400-e29b-41d4-a716-446655440002', 'React', 1, '#61DAFB'),
('550e8400-e29b-41d4-a716-446655440002', 'Next.js', 2, '#000000'),
('550e8400-e29b-41d4-a716-446655440002', 'Vue.js', 3, '#4FC08D'),
('550e8400-e29b-41d4-a716-446655440002', 'Angular', 4, '#DD0031'),
('550e8400-e29b-41d4-a716-446655440002', 'Svelte', 5, '#FF3E00'),

-- Code Editor Poll
('550e8400-e29b-41d4-a716-446655440003', 'Visual Studio Code', 1, '#007ACC'),
('550e8400-e29b-41d4-a716-446655440003', 'WebStorm', 2, '#000000'),
('550e8400-e29b-41d4-a716-446655440003', 'Vim/Neovim', 3, '#019733'),
('550e8400-e29b-41d4-a716-446655440003', 'Sublime Text', 4, '#FF9800'),
('550e8400-e29b-41d4-a716-446655440003', 'Atom', 5, '#66595C');

-- Note: Sample votes will be added after user profiles are created
-- This seed data provides a good starting point for testing the polling system