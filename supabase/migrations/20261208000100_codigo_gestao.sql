-- Commit 6: cadastro de Gestão protegido por código.
-- Esta função já foi aplicada diretamente no projeto Supabase.
-- Configure no Supabase Vault um segredo chamado help_desk_codigo_gestao.
-- Use um valor aleatório forte e não o armazene neste repositório.

do $migration$
begin
  if pg_catalog.to_regclass('vault.decrypted_secrets') is null then
    raise exception 'Ative o Supabase Vault antes de executar esta migration.';
  end if;
end;
$migration$;

create or replace function public.criar_perfil_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  tipo_solicitado text;
  tipo_final text;
  codigo_informado text;
  codigo_configurado text;
begin
  tipo_solicitado := coalesce(new.raw_user_meta_data ->> 'tipo', 'aluno');

  if tipo_solicitado = 'gestao' then
    codigo_informado := coalesce(new.raw_user_meta_data ->> 'codigo_gestao', '');

    select segredo.decrypted_secret
      into codigo_configurado
      from vault.decrypted_secrets as segredo
     where segredo.name = 'help_desk_codigo_gestao'
     limit 1;

    if not found or nullif(pg_catalog.btrim(codigo_configurado), '') is null then
      raise exception 'Código de Gestão não configurado no Supabase Vault.';
    end if;

    if codigo_informado is distinct from codigo_configurado then
      raise exception 'Código de Gestão inválido.';
    end if;

    tipo_final := 'gestao';
  elsif tipo_solicitado = 'professor' then
    tipo_final := 'professor';
  else
    tipo_final := 'aluno';
  end if;

  insert into public.perfis (id, nome, tipo)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'nome', ''),
      split_part(new.email, '@', 1)
    ),
    tipo_final
  );

  if tipo_solicitado = 'gestao' then
    update auth.users
       set raw_user_meta_data = raw_user_meta_data - 'codigo_gestao'
     where id = new.id;
  end if;

  return new;
end;
$function$;
