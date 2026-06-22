-- Vote counter functions for atomic increment/decrement

create or replace function public.increment_votes(feedback_id_param uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.feedback_posts
  set votes_count = votes_count + 1
  where id = feedback_id_param;
end;
$$;

create or replace function public.decrement_votes(feedback_id_param uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.feedback_posts
  set votes_count = greatest(votes_count - 1, 0)
  where id = feedback_id_param;
end;
$$;
