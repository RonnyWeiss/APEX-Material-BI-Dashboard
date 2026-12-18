prompt --application/pages/page_09999
begin
--   Manifest
--     PAGE: 09999
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_page(
 p_id=>9999
,p_user_interface_id=>wwv_flow_api.id(64169313142779891950)
,p_name=>'Login'
,p_alias=>'LOGIN'
,p_step_title=>'Login'
,p_warn_on_unsaved_changes=>'N'
,p_first_item=>'AUTO_FIRST_ITEM'
,p_welcome_text=>wwv_flow_string.join(wwv_flow_t_varchar2(
'<video style="position: fixed;height: 100%;width: 100%;object-fit: cover;object-position: center;" autoplay muted loop playsinline src="#APP_IMAGES#dashboard-demo.mp4"></video>',
'<div style="position: fixed;height: 100%;width: 100%;object-fit: cover;object-position: center;background-color:rgba(0,0,0,0.25)"></div>'))
,p_autocomplete_on_off=>'OFF'
,p_inline_css=>wwv_flow_string.join(wwv_flow_t_varchar2(
'.t-Login-logo.fa {',
'	color: rgb(30, 30, 30);',
'}',
'',
'.t-Login-header {',
'	padding: 0px 0;',
'}',
'',
'.t-Login-region,',
'.t-MediaList {',
'	background: rgba(255, 255, 255, 1) !important;',
'}',
'',
'.t-Login-logo {',
'	background-image: url("&APP_IMAGES.contact.jpg");',
'	background-size: cover;',
'	border-radius: 50%;',
'	width: 100px;',
'	height: 100px;',
'	cursor: pointer;',
'}',
'',
'.t-Login-containerBody {',
'margin-top:25px !important;',
'}'))
,p_step_template=>wwv_flow_api.id(64169181257207891846)
,p_page_template_options=>'#DEFAULT#'
,p_page_is_public_y_n=>'Y'
,p_browser_cache=>'Y'
,p_last_updated_by=>'RONNYWEISS@OUTLOOK.COM'
,p_last_upd_yyyymmddhh24miss=>'20210426205050'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(48645232117906358748)
,p_plug_name=>'&APP_TITLE.'
,p_region_template_options=>'#DEFAULT#:t-Login-region--headerIcon'
,p_plug_template=>wwv_flow_api.id(64169227189862891881)
,p_plug_display_sequence=>30
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_plug_display_condition_type=>'EXPRESSION'
,p_plug_display_when_condition=>wwv_flow_string.join(wwv_flow_t_varchar2(
'NOT (OWA_UTIL.GET_CGI_ENV(''HTTP_USER_AGENT'') LIKE ''%MSIE%'' OR',
'OWA_UTIL.GET_CGI_ENV(''HTTP_USER_AGENT'') LIKE ''%Trident%'')'))
,p_plug_display_when_cond2=>'PLSQL'
,p_attribute_01=>'N'
,p_attribute_02=>'TEXT'
,p_attribute_03=>'Y'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(58103576415666351269)
,p_plug_name=>'Attention!'
,p_region_template_options=>'#DEFAULT#:t-Alert--wizard:t-Alert--defaultIcons:t-Alert--warning'
,p_plug_template=>wwv_flow_api.id(64169197417353891857)
,p_plug_display_sequence=>10
,p_include_in_reg_disp_sel_yn=>'Y'
,p_plug_source=>'<div style="text-align:center;"><h3>You are using Microsoft Internet Explorer (IE). APEX 20.2 and also this app cannot support this browser anymore! Furthermore, this browser is also soon no longer supported by the manufacturer and thus represents a '
||'security risk! Please use a modern and fully supported browser like <a target="_blank" href="https://www.mozilla.org">Mozilla Firefox</a>, <a target="_blank" href="https://www.microsoft.com/edge">Microsoft Edge</a>, <a target="_blank" href="https://w'
||'ww.google.com/chrome">Google Chrome</a> or others.</h3></div>'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_plug_display_condition_type=>'EXPRESSION'
,p_plug_display_when_condition=>wwv_flow_string.join(wwv_flow_t_varchar2(
'OWA_UTIL.GET_CGI_ENV(''HTTP_USER_AGENT'') LIKE ''%MSIE%'' OR',
'OWA_UTIL.GET_CGI_ENV(''HTTP_USER_AGENT'') LIKE ''%Trident%'''))
,p_plug_display_when_cond2=>'PLSQL'
,p_attribute_01=>'N'
,p_attribute_02=>'HTML'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(26927860688816112972)
,p_button_sequence=>20
,p_button_plug_id=>wwv_flow_api.id(48645232117906358748)
,p_button_name=>'Privacy'
,p_button_action=>'REDIRECT_APP'
,p_button_template_options=>'#DEFAULT#:t-Button--noUI:t-Button--iconRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Privacy'
,p_button_position=>'BELOW_BOX'
,p_button_redirect_url=>'f?p=103428:36:&SESSION.::&DEBUG.:::'
,p_icon_css_classes=>'fa-lock-check'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(26927861112668112972)
,p_button_sequence=>40
,p_button_plug_id=>wwv_flow_api.id(48645232117906358748)
,p_button_name=>'Imprint'
,p_button_action=>'REDIRECT_APP'
,p_button_template_options=>'#DEFAULT#:t-Button--noUI:t-Button--iconRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Imprint'
,p_button_position=>'BELOW_BOX'
,p_button_redirect_url=>'f?p=103428:35:&SESSION.::&DEBUG.:::'
,p_icon_css_classes=>'fa-envelope-user'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(26927861512504112972)
,p_button_sequence=>40
,p_button_plug_id=>wwv_flow_api.id(48645232117906358748)
,p_button_name=>'LOGIN'
,p_button_action=>'SUBMIT'
,p_button_template_options=>'#DEFAULT#:t-Button--large:t-Button--pill:t-Button--gapBottom'
,p_button_template_id=>wwv_flow_api.id(64169290639049891930)
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Log In'
,p_button_cattributes=>'style="width: 100%;"'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(26927861930848112973)
,p_button_sequence=>30
,p_button_plug_id=>wwv_flow_api.id(48645232117906358748)
,p_button_name=>'AutoFillBtn'
,p_button_action=>'DEFINED_BY_DA'
,p_button_template_options=>'#DEFAULT#:t-Button--large:t-Button--noUI:t-Button--iconLeft:t-Button--stretch'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Login: user-demo / 1234567@'
,p_button_position=>'TOP'
,p_warn_on_unsaved_changes=>null
,p_icon_css_classes=>'fa-arrow-right-alt fa-anim-horizontal-shake'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(26927862379747112973)
,p_name=>'P9999_USERNAME'
,p_item_sequence=>20
,p_item_plug_id=>wwv_flow_api.id(48645232117906358748)
,p_prompt=>'username'
,p_placeholder=>'username'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>40
,p_cMaxlength=>100
,p_field_template=>wwv_flow_api.id(64169289241047891929)
,p_item_icon_css_classes=>'fa-user'
,p_item_template_options=>'#DEFAULT#'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'N'
,p_attribute_02=>'N'
,p_attribute_04=>'TEXT'
,p_attribute_05=>'NONE'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(26927862717511112974)
,p_name=>'P9999_PASSWORD'
,p_item_sequence=>30
,p_item_plug_id=>wwv_flow_api.id(48645232117906358748)
,p_prompt=>'password'
,p_placeholder=>'password'
,p_display_as=>'NATIVE_PASSWORD'
,p_cSize=>40
,p_cMaxlength=>100
,p_field_template=>wwv_flow_api.id(64169289241047891929)
,p_item_icon_css_classes=>'fa-key'
,p_item_template_options=>'#DEFAULT#'
,p_is_persistent=>'N'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'Y'
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(26927865641627112977)
,p_name=>'Auto Fill Items'
,p_event_sequence=>10
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(26927861930848112973)
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26927866171643112978)
,p_event_id=>wwv_flow_api.id(26927865641627112977)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_SET_VALUE'
,p_affected_elements_type=>'ITEM'
,p_affected_elements=>'P9999_USERNAME'
,p_attribute_01=>'STATIC_ASSIGNMENT'
,p_attribute_02=>'user-demo'
,p_attribute_09=>'N'
,p_wait_for_result=>'Y'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26927866644605112978)
,p_event_id=>wwv_flow_api.id(26927865641627112977)
,p_event_result=>'TRUE'
,p_action_sequence=>20
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_SET_VALUE'
,p_affected_elements_type=>'ITEM'
,p_affected_elements=>'P9999_PASSWORD'
,p_attribute_01=>'STATIC_ASSIGNMENT'
,p_attribute_02=>'1234567@'
,p_attribute_09=>'N'
,p_wait_for_result=>'Y'
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(26927867961217112979)
,p_name=>'Linktree on Click'
,p_event_sequence=>20
,p_triggering_element_type=>'JQUERY_SELECTOR'
,p_triggering_element=>'.t-Login-logo'
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(26927868390365112979)
,p_event_id=>wwv_flow_api.id(26927867961217112979)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_JAVASCRIPT_CODE'
,p_attribute_01=>'window.open(''https://linktr.ee/ronny.weiss'', ''_blank'');'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(26927863542602112975)
,p_process_sequence=>10
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Set Username Cookie'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'apex_authentication.send_login_username_cookie (',
'    p_username => lower(:P9999_USERNAME) );'))
,p_process_clob_language=>'PLSQL'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(26927863159026112975)
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Login'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'apex_authentication.login(',
'    p_username => :P9999_USERNAME,',
'    p_password => :P9999_PASSWORD );'))
,p_process_clob_language=>'PLSQL'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(26927864379150112976)
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_SESSION_STATE'
,p_process_name=>'Clear Page(s) Cache'
,p_attribute_01=>'CLEAR_CACHE_CURRENT_PAGE'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(26927863899734112975)
,p_process_sequence=>10
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Get Username Cookie'
,p_process_sql_clob=>':P9999_USERNAME := apex_authentication.get_login_username_cookie;'
,p_process_clob_language=>'PLSQL'
);
wwv_flow_api.component_end;
end;
/
