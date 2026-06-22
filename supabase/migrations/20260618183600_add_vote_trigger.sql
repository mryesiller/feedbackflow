-- Auto-increment/decrement votes_count when votes are inserted/deleted

create or replace function public.update_votes_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if TG_OP = 'INSERT' then
    update public.feedback_posts
    set votes_count = votes_count + 1
    where id = new.feedback_id;
  elsif TG_OP = 'DELETE' then
    update public.feedback_posts
    set votes_count = greatest(votes_count - 1, 0)
    where id = old.feedback_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_vote_change on public.votes;

create trigger on_vote_change
  after insert or delete on public.votes
  for each row execute function public.update_votes_count();
