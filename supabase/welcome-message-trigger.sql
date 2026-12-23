-- =============================================================================
-- SportBridge — Welcome message trigger for new users
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Function: insert welcome notification when new profile is created
CREATE OR REPLACE FUNCTION public.send_welcome_notification()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Skip admin accounts
  IF NEW.role IN ('super_admin', 'admin') THEN
    RETURN NEW;
  END IF;

  -- Insert a welcome notification
  INSERT INTO public.notifications (user_id, notification_type, data, created_at)
  VALUES (
    NEW.id,
    'admin_message',
    jsonb_build_object(
      'message', 'Welcome to SportBridge! Open your dashboard and complete your profile to be discovered by clubs, agents and scouts worldwide. Check your inbox for a welcome message from our team.'
    ),
    NOW()
  );

  RETURN NEW;
END;
$$;

-- Drop existing trigger if any
DROP TRIGGER IF EXISTS on_new_profile_welcome ON public.profiles;

-- Create trigger on new profile insert
CREATE TRIGGER on_new_profile_welcome
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.send_welcome_notification();

SELECT 'Welcome notification trigger created' AS status;
