prompt --application/shared_components/logic/application_processes/download_app
begin
--   Manifest
--     APPLICATION PROCESS: DOWNLOAD_APP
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
 p_id=>wwv_flow_api.id(31634508795227903707)
,p_process_sequence=>1
,p_process_point=>'ON_DEMAND'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'DOWNLOAD_APP'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'DECLARE',
'    VR_BLOB           BLOB;',
'    VR_TAR_OFFSET     PLS_INTEGER := 1;',
'    VR_SRC_OFFSET     PLS_INTEGER := 1;',
'    VR_LNG            PLS_INTEGER := DBMS_LOB.DEFAULT_LANG_CTX;',
'    VR_WARN           PLS_INTEGER := DBMS_LOB.WARN_INCONVERTIBLE_CHAR;',
'    VR_FILE_NAME      VARCHAR2(100 CHAR) := ''f'' || :APP_ID || ''.sql'';',
'    VR_MIME_TYPE      VARCHAR2(100 CHAR) := ''application/sql'';',
'    VR_ADD_SO         VARCHAR2(10 CHAR) := ''Y'';',
'    VR_EXPORT_FILES   APEX_T_EXPORT_FILES;',
'    VR_CLOB           CLOB;',
'BEGIN',
'    VR_EXPORT_FILES := APEX_EXPORT.GET_APPLICATION(',
'        P_APPLICATION_ID            => :APP_ID,',
'        P_SPLIT                     => FALSE,',
'        P_WITH_DATE                 => TRUE,',
'        P_WITH_IR_PUBLIC_REPORTS    => FALSE,',
'        P_WITH_IR_PRIVATE_REPORTS   => FALSE,',
'        P_WITH_IR_NOTIFICATIONS     => FALSE,',
'        P_WITH_TRANSLATIONS         => FALSE,',
'        P_WITH_PKG_APP_MAPPING      => FALSE,',
'        P_WITH_ORIGINAL_IDS         => FALSE,',
'        P_WITH_NO_SUBSCRIPTIONS     => FALSE,',
'        P_WITH_COMMENTS             => FALSE,',
'        P_WITH_SUPPORTING_OBJECTS   => VR_ADD_SO,',
'        P_WITH_ACL_ASSIGNMENTS      => FALSE,',
'        P_COMPONENTS                => NULL',
'    );',
'',
'    DBMS_LOB.CREATETEMPORARY(',
'        LOB_LOC   => VR_BLOB,',
'        CACHE     => FALSE',
'    );',
'    DBMS_LOB.CONVERTTOBLOB(',
'        DEST_LOB       => VR_BLOB,',
'        SRC_CLOB       => VR_EXPORT_FILES(',
'            1',
'        ).CONTENTS,',
'        AMOUNT         => DBMS_LOB.LOBMAXSIZE,',
'        DEST_OFFSET    => VR_TAR_OFFSET,',
'        SRC_OFFSET     => VR_SRC_OFFSET,',
'        BLOB_CSID      => DBMS_LOB.DEFAULT_CSID,',
'        LANG_CONTEXT   => VR_LNG,',
'        WARNING        => VR_WARN',
'    );',
'',
'    SYS.HTP.INIT;',
'    SYS.OWA_UTIL.MIME_HEADER(',
'        VR_MIME_TYPE,',
'        FALSE',
'    );',
'    SYS.HTP.P(''Content-length:'' ||',
'    SYS.DBMS_LOB.GETLENGTH(VR_BLOB));',
'',
'    SYS.HTP.P(''Content-Disposition: attachment; filename="'' ||',
'    VR_FILE_NAME || ''"'');',
'    SYS.HTP.P(''Cache-Control: no-cache'');',
'    SYS.OWA_UTIL.HTTP_HEADER_CLOSE;',
'    SYS.WPG_DOCLOAD.DOWNLOAD_FILE(VR_BLOB);',
'    APEX_APPLICATION.STOP_APEX_ENGINE;',
'    DBMS_LOB.FREETEMPORARY(VR_BLOB);',
'END;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_type=>'NEVER'
,p_security_scheme=>'MUST_NOT_BE_PUBLIC_USER'
);
wwv_flow_api.component_end;
end;
/
