-- Row Level Security Policies

-- Profiles policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can view all active profiles
CREATE POLICY "Users can view active profiles" ON profiles
  FOR SELECT USING (is_active = true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Only authenticated users can insert profiles
CREATE POLICY "Authenticated users can insert profiles" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Polls policies
ALTER TABLE polls ENABLE ROW LEVEL SECURITY;

-- Everyone can view active polls
CREATE POLICY "Everyone can view active polls" ON polls
  FOR SELECT USING (status = 'active');

-- Admins can view all polls
CREATE POLICY "Admins can view all polls" ON polls
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Creators can view their own polls
CREATE POLICY "Creators can view own polls" ON polls
  FOR SELECT USING (creator_id = auth.uid());

-- Only admins can create polls
CREATE POLICY "Only admins can create polls" ON polls
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Only admins can update polls
CREATE POLICY "Only admins can update polls" ON polls
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Only admins can delete polls
CREATE POLICY "Only admins can delete polls" ON polls
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Poll options policies
ALTER TABLE poll_options ENABLE ROW LEVEL SECURITY;

-- Everyone can view options for active polls
CREATE POLICY "Everyone can view poll options" ON poll_options
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM polls 
      WHERE polls.id = poll_options.poll_id 
      AND polls.status = 'active'
    )
  );

-- Admins can view all poll options
CREATE POLICY "Admins can view all poll options" ON poll_options
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Only admins can manage poll options
CREATE POLICY "Only admins can manage poll options" ON poll_options
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Votes policies
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Users can view their own votes
CREATE POLICY "Users can view own votes" ON votes
  FOR SELECT USING (voter_id = auth.uid());

-- Admins can view all votes
CREATE POLICY "Admins can view all votes" ON votes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Users can insert votes for active polls (one per poll)
CREATE POLICY "Users can vote on active polls" ON votes
  FOR INSERT WITH CHECK (
    auth.uid() = voter_id AND
    EXISTS (
      SELECT 1 FROM polls 
      WHERE polls.id = poll_id 
      AND polls.status = 'active'
      AND (polls.expires_at IS NULL OR polls.expires_at > now())
    )
  );

-- Users can delete their own votes (undo)
CREATE POLICY "Users can undo own votes" ON votes
  FOR DELETE USING (
    voter_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM polls 
      WHERE polls.id = poll_id 
      AND polls.status = 'active'
    )
  );

-- Vote sessions policies
ALTER TABLE vote_sessions ENABLE ROW LEVEL SECURITY;

-- Only admins can view vote sessions
CREATE POLICY "Only admins can view vote sessions" ON vote_sessions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Allow anonymous vote session creation
CREATE POLICY "Allow vote session creation" ON vote_sessions
  FOR INSERT WITH CHECK (true);

-- Allow vote session updates for fraud detection
CREATE POLICY "Allow vote session updates" ON vote_sessions
  FOR UPDATE USING (true);