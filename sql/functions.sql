-- Database functions for polls and votes

-- Function to get poll results
CREATE OR REPLACE FUNCTION get_poll_results(poll_uuid UUID)
RETURNS TABLE (
  option_id UUID,
  option_text TEXT,
  vote_count BIGINT,
  percentage NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  WITH vote_counts AS (
    SELECT 
      po.id as option_id,
      po.option_text,
      COUNT(v.id) as vote_count
    FROM poll_options po
    LEFT JOIN votes v ON po.id = v.option_id AND v.is_valid = true
    WHERE po.poll_id = poll_uuid
    GROUP BY po.id, po.option_text
  ),
  total_votes AS (
    SELECT SUM(vote_count) as total FROM vote_counts
  )
  SELECT 
    vc.option_id,
    vc.option_text,
    vc.vote_count,
    CASE 
      WHEN tv.total > 0 THEN ROUND((vc.vote_count::NUMERIC / tv.total::NUMERIC) * 100, 2)
      ELSE 0
    END as percentage
  FROM vote_counts vc
  CROSS JOIN total_votes tv
  ORDER BY vc.vote_count DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user can vote on poll
CREATE OR REPLACE FUNCTION can_user_vote(poll_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
  poll_record polls%ROWTYPE;
  existing_votes INTEGER;
BEGIN
  -- Get poll details
  SELECT * INTO poll_record FROM polls WHERE id = poll_uuid;
  
  -- Check if poll exists and is active
  IF NOT FOUND OR poll_record.status != 'active' THEN
    RETURN FALSE;
  END IF;
  
  -- Check if poll has expired
  IF poll_record.expires_at IS NOT NULL AND poll_record.expires_at < now() THEN
    RETURN FALSE;
  END IF;
  
  -- Check existing votes
  SELECT COUNT(*) INTO existing_votes 
  FROM votes 
  WHERE poll_id = poll_uuid AND voter_id = user_uuid AND is_valid = true;
  
  -- If multiple votes not allowed and user has already voted
  IF NOT poll_record.allow_multiple_votes AND existing_votes > 0 THEN
    RETURN FALSE;
  END IF;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to cast vote with fraud detection
CREATE OR REPLACE FUNCTION cast_vote(
  poll_uuid UUID,
  option_uuid UUID,
  voter_uuid UUID,
  ip_addr INET DEFAULT NULL,
  user_agent_str TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
  poll_record polls%ROWTYPE;
  existing_votes INTEGER;
BEGIN
  -- Check if user can vote
  IF NOT can_user_vote(poll_uuid, voter_uuid) THEN
    RETURN FALSE;
  END IF;
  
  -- Get poll details for multiple vote check
  SELECT * INTO poll_record FROM polls WHERE id = poll_uuid;
  
  -- If multiple votes not allowed, remove existing votes
  IF NOT poll_record.allow_multiple_votes THEN
    DELETE FROM votes 
    WHERE poll_id = poll_uuid AND voter_id = voter_uuid;
  END IF;
  
  -- Insert the vote
  INSERT INTO votes (poll_id, option_id, voter_id, ip_address, user_agent, voted_at, is_valid)
  VALUES (poll_uuid, option_uuid, voter_uuid, ip_addr, user_agent_str, now(), true);
  
  RETURN TRUE;
  
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's vote on a poll
CREATE OR REPLACE FUNCTION get_user_vote(poll_uuid UUID, user_uuid UUID)
RETURNS TABLE (
  option_id UUID,
  voted_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT v.option_id, v.voted_at
  FROM votes v
  WHERE v.poll_id = poll_uuid 
    AND v.voter_id = user_uuid 
    AND v.is_valid = true
  ORDER BY v.voted_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get poll analytics
CREATE OR REPLACE FUNCTION get_poll_analytics()
RETURNS TABLE (
  total_polls BIGINT,
  active_polls BIGINT,
  total_votes BIGINT,
  total_voters BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM polls) as total_polls,
    (SELECT COUNT(*) FROM polls WHERE status = 'active') as active_polls,
    (SELECT COUNT(*) FROM votes WHERE is_valid = true) as total_votes,
    (SELECT COUNT(DISTINCT voter_id) FROM votes WHERE is_valid = true) as total_voters;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, role)
  VALUES (NEW.id, NEW.email, 'student');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();