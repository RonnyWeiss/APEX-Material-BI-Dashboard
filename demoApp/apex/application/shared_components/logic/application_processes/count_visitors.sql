prompt --application/shared_components/logic/application_processes/count_visitors
begin
--   Manifest
--     APPLICATION PROCESS: COUNT_VISITORS
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_flow_process(
 p_id=>wwv_flow_api.id(18807501226173479)
,p_process_sequence=>1
,p_process_point=>'ON_NEW_INSTANCE'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'COUNT_VISITORS'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'merge into t_visitor_count t',
'using dual on ( t.app_id = v(''APP_ID'') and t.day_occ = trunc(sysdate) )',
'when matched then update',
'set t.visitors = visitors + 1',
'when not matched then',
'insert (',
'    app_id,',
'    day_occ,',
'    visitors )',
'values',
'    ( ',
'    v(''APP_ID''),',
'    trunc(sysdate),',
'    1 );',
'commit;'))
,p_process_clob_language=>'PLSQL'
,p_process_when=>'select 1 from user_tables where table_name = ''T_VISITOR_COUNT'''
,p_process_when_type=>'EXISTS'
);
wwv_flow_api.component_end;
end;
/
