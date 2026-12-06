begin;
-- L4 account managers may only issue or delete accounts below their own level (L1-L3).
-- L4 and L5 accounts are issued and deleted by L5 only. L5 keeps full control,
-- except for self-deletion and removing the last L5 (unchanged checks).

create or replace function public.initialize_provisioned_account(p_user uuid,p_name text,p_student_id text,p_gender text,p_role text default 'STUDENT',p_position text default null,p_issuer uuid default null)
returns void language plpgsql security definer set search_path=pg_catalog,public as $$
declare issuer_level int; target_level int;begin
 if p_issuer is not null then
  select r.level into issuer_level from public.user_roles u join public.roles r on r.code=u.role_code where u.user_id=p_issuer;
  select level into target_level from public.roles where code=p_role;
  if issuer_level is distinct from 5 and coalesce(target_level,5)>=coalesce(issuer_level,0) then raise exception 'EQUAL_OR_HIGHER_ROLE_DENIED';end if;
 end if;
 perform app_private.initialize_provisioned_account(p_user,p_name,p_student_id,p_gender,p_role,p_position,p_issuer);
end $$;
revoke all on function public.initialize_provisioned_account(uuid,text,text,text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.initialize_provisioned_account(uuid,text,text,text,text,text,uuid) to service_role;

create or replace function public.begin_managed_account_action(p_actor uuid,p_target uuid,p_name text,p_operation text,p_login_id text default null,p_sealed text default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare target public.profiles; target_role text; actor_level int; target_level int; op_id uuid=gen_random_uuid(); next_version int;begin
 perform pg_advisory_xact_lock(20261108,8);
 if not exists(select 1 from public.profiles p join public.user_roles r on r.user_id=p.id where p.id=p_actor and p.status='ACTIVE' and not p.credentials_pending and r.role_code in ('COUNCIL_EXECUTIVE','PR_DIRECTOR','SUPERVISING_TEACHER')) then raise exception 'ACCOUNT_MANAGER_REQUIRED';end if;
 if p_operation='reissue' and not exists(select 1 from public.user_roles where user_id=p_actor and role_code='SUPERVISING_TEACHER') then raise exception 'L5_REQUIRED';end if;
 if p_actor=p_target then raise exception 'SELF_ACCOUNT_ACTION_DENIED';end if;
 if p_operation is null or p_operation not in ('reissue','delete') then raise exception 'INVALID_OPERATION';end if;
 select * into target from public.profiles where id=p_target for update;
 if not found then raise exception 'ACCOUNT_NOT_FOUND';end if;
 if p_name is null or p_name<>target.display_name then raise exception 'CONFIRM_NAME_REQUIRED';end if;
 select role_code into target_role from public.user_roles where user_id=p_target;
 select r.level into actor_level from public.user_roles u join public.roles r on r.code=u.role_code where u.user_id=p_actor;
 select level into target_level from public.roles where code=target_role;
 -- Judge by role level, not status: a suspended L4/L5 is still out of an L4's reach.
 if actor_level is distinct from 5 and coalesce(target_level,5)>=coalesce(actor_level,0) then raise exception 'EQUAL_OR_HIGHER_ROLE_DENIED';end if;
 if target_role='SUPERVISING_TEACHER' and not exists(select 1 from public.profiles p join public.user_roles r on r.user_id=p.id where p.id<>p_target and p.status='ACTIVE' and not p.credentials_pending and r.role_code='SUPERVISING_TEACHER') then raise exception 'LAST_L5_REQUIRED';end if;
 if p_operation='reissue' and target.status<>'ACTIVE' then raise exception 'ACTIVE_ACCOUNT_REQUIRED';end if;
 if p_operation='reissue' and (p_login_id is null or p_login_id!~'^tmp_[a-z0-9_]{4,20}$' or p_sealed is null or octet_length(p_sealed) not between 20 and 8192) then raise exception 'INVALID_TEMPORARY_CREDENTIAL';end if;
 next_version=target.credential_version+1;
 -- Revoke old refresh sessions and JWT access before any remote Auth update.
 delete from auth.refresh_tokens where user_id::text=p_target::text;
 delete from auth.sessions where user_id=p_target;
 delete from app_private.credential_progress where user_id=p_target;
 delete from app_private.temporary_account_credentials where user_id=p_target;
 update public.profiles set credentials_pending=true,credential_version=next_version,
  login_id=case when p_operation='reissue' then p_login_id else login_id end,
  status=case when p_operation='delete' then 'SUSPENDED' else status end where id=p_target;
 insert into app_private.account_maintenance(user_id,operation_id,operation,credential_version,sealed_password,actor_id)
 values(p_target,op_id,p_operation,next_version,p_sealed,p_actor)
 on conflict(user_id) do update set operation_id=excluded.operation_id,operation=excluded.operation,credential_version=excluded.credential_version,sealed_password=excluded.sealed_password,actor_id=excluded.actor_id,created_at=now();
 insert into public.audit_logs(actor_id,action,resource_id) values(p_actor,'account.'||p_operation||'_requested',p_target);
 return jsonb_build_object('operationId',op_id,'credentialVersion',next_version);
end $$;
revoke all on function public.begin_managed_account_action(uuid,uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.begin_managed_account_action(uuid,uuid,text,text,text,text) to service_role;

commit;
