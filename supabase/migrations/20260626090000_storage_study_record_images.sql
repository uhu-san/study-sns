-- ============================================================
-- 勉強記録の画像保存用 Storage バケット
-- ============================================================

insert into storage.buckets (id, name, public)
values ('study-record-images', 'study-record-images', true)
on conflict (id) do nothing;

-- アップロードパスは "<user_id>/<filename>" の形式とし、
-- フォルダ名（先頭セグメント）が自分の user_id と一致する場合のみ書き込みを許可する。

create policy "study_record_images_select_all"
on storage.objects for select
using (bucket_id = 'study-record-images');

create policy "study_record_images_insert_own"
on storage.objects for insert
with check (
  bucket_id = 'study-record-images'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "study_record_images_update_own"
on storage.objects for update
using (
  bucket_id = 'study-record-images'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "study_record_images_delete_own"
on storage.objects for delete
using (
  bucket_id = 'study-record-images'
  and auth.uid()::text = (storage.foldername(name))[1]
);
