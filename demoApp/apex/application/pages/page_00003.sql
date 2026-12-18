prompt --application/pages/page_00003
begin
--   Manifest
--     PAGE: 00003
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
 p_id=>3
,p_user_interface_id=>wwv_flow_api.id(64169313142779891950)
,p_name=>'Item Settings'
,p_alias=>'ITEM-SETTINGS'
,p_page_mode=>'MODAL'
,p_step_title=>'Item Settings'
,p_autocomplete_on_off=>'OFF'
,p_page_template_options=>'#DEFAULT#'
,p_last_updated_by=>'RONNY'
,p_last_upd_yyyymmddhh24miss=>'20261217213620'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(65475442745543752074)
,p_plug_name=>'Buttons'
,p_region_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_api.id(64169202117904891861)
,p_plug_display_sequence=>10
,p_include_in_reg_disp_sel_yn=>'Y'
,p_plug_display_point=>'REGION_POSITION_03'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_attribute_01=>'N'
,p_attribute_02=>'HTML'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(65475442937030752076)
,p_plug_name=>'Form'
,p_region_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_api.id(64169201102586891861)
,p_plug_display_sequence=>10
,p_include_in_reg_disp_sel_yn=>'Y'
,p_query_type=>'TABLE'
,p_query_table=>'T_DASHBOARD_ITEMS'
,p_include_rowid_column=>false
,p_is_editable=>false
,p_plug_source_type=>'NATIVE_FORM'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(65475442837219752075)
,p_button_sequence=>40
,p_button_plug_id=>wwv_flow_api.id(65475442745543752074)
,p_button_name=>'CLOSE'
,p_button_action=>'DEFINED_BY_DA'
,p_button_template_options=>'#DEFAULT#:t-Button--iconRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Close'
,p_button_position=>'CLOSE'
,p_warn_on_unsaved_changes=>null
,p_icon_css_classes=>'fa-close'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(65475444576951752092)
,p_button_sequence=>20
,p_button_plug_id=>wwv_flow_api.id(65475442745543752074)
,p_button_name=>'CREATE'
,p_button_action=>'SUBMIT'
,p_button_template_options=>'#DEFAULT#:t-Button--iconRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Create'
,p_button_position=>'CREATE'
,p_button_condition=>'P3_ITEM_IDENT'
,p_button_condition_type=>'ITEM_IS_NULL'
,p_icon_css_classes=>'fa-save'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(65475444401405752091)
,p_button_sequence=>30
,p_button_plug_id=>wwv_flow_api.id(65475442745543752074)
,p_button_name=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_options=>'#DEFAULT#:t-Button--iconRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Delete'
,p_button_position=>'DELETE'
,p_button_execute_validations=>'N'
,p_button_condition=>'P3_ITEM_IDENT'
,p_button_condition_type=>'ITEM_IS_NOT_NULL'
,p_icon_css_classes=>'fa-trash-o'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(65502198893857795443)
,p_button_sequence=>10
,p_button_plug_id=>wwv_flow_api.id(65475442745543752074)
,p_button_name=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_options=>'#DEFAULT#:t-Button--iconRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
,p_button_position=>'EDIT'
,p_button_condition=>'P3_ITEM_IDENT'
,p_button_condition_type=>'ITEM_IS_NOT_NULL'
,p_icon_css_classes=>'fa-save'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(25648618766562817146)
,p_name=>'P3_CHART_TYPE'
,p_source_data_type=>'VARCHAR2'
,p_item_sequence=>80
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_default=>'area-spline'
,p_prompt=>'Chart Type'
,p_source=>'ATTRIBUTE_01'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'STATIC:Bar;bar,Line;line,Area;area,Area Spline;area-spline,Bubble;bubble,Donut;donut,Gauge;gauge,Pie;pie,Radar;radar,Scatter;scatter,Spline;spline,Step;step,Area Step;area-step,Area Spline Range;area-spline-range,Area Line Range;area-line-range,Area '
||'Step Range;area-step-range,Polar;polar,Treemap;treemap,Funnel;funnel,Candlestick;candlestick'
,p_cHeight=>1
,p_display_when=>'P3_TYPE_ID'
,p_display_when2=>'chart'
,p_display_when_type=>'VAL_OF_ITEM_IN_COND_EQ_COND2'
,p_field_template=>wwv_flow_api.id(64169289497924891929)
,p_item_template_options=>'#DEFAULT#'
,p_is_persistent=>'N'
,p_lov_display_extra=>'NO'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'NONE'
,p_attribute_02=>'N'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(26106861444355147456)
,p_name=>'P3_MAP_TOUR'
,p_source_data_type=>'VARCHAR2'
,p_item_sequence=>90
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_default=>'1'
,p_prompt=>'Tour enabled'
,p_source=>'ATTRIBUTE_01'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'STATIC:Enabled;1,Disabled;0'
,p_cHeight=>1
,p_display_when=>'P3_TYPE_ID'
,p_display_when2=>'map'
,p_display_when_type=>'VAL_OF_ITEM_IN_COND_EQ_COND2'
,p_field_template=>wwv_flow_api.id(64169289497924891929)
,p_item_template_options=>'#DEFAULT#'
,p_is_persistent=>'N'
,p_lov_display_extra=>'NO'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'NONE'
,p_attribute_02=>'N'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(26106861538225147457)
,p_name=>'P3_SAMPLE_TYPE'
,p_source_data_type=>'VARCHAR2'
,p_item_sequence=>100
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_default=>'iframe'
,p_prompt=>'HTML Sample Type'
,p_source=>'ATTRIBUTE_01'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'STATIC:iFrame Diashow;iframe,Image Diashow;diashow,Static HTML;html,APEX Components - Map Region;acmap,APEX Components - Interactive Report;acir,APEX Components - Jet Chart;acjetchart'
,p_cHeight=>1
,p_display_when=>'P3_TYPE_ID'
,p_display_when2=>'html'
,p_display_when_type=>'VAL_OF_ITEM_IN_COND_EQ_COND2'
,p_field_template=>wwv_flow_api.id(64169289497924891929)
,p_item_template_options=>'#DEFAULT#'
,p_is_persistent=>'N'
,p_lov_display_extra=>'NO'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'NONE'
,p_attribute_02=>'N'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(65475443633679752083)
,p_name=>'P3_ITEM_IDENT'
,p_source_data_type=>'NUMBER'
,p_is_primary_key=>true
,p_item_sequence=>20
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_source=>'ITEM_IDENT'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_HIDDEN'
,p_is_persistent=>'N'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'Y'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(65475443758603752084)
,p_name=>'P3_DASHBOARD_IDENT'
,p_source_data_type=>'NUMBER'
,p_item_sequence=>30
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_source=>'DASHBOARD_IDENT'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_HIDDEN'
,p_is_persistent=>'N'
,p_protection_level=>'S'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'Y'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(65475443840292752085)
,p_name=>'P3_ITEM_TITLE'
,p_source_data_type=>'VARCHAR2'
,p_item_sequence=>40
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_default=>'SELECT TITLE FROM T_DASHBOARD_ITEM_TYPES WHERE TYPE_ID = :P3_TYPE_ID AND :P3_ITEM_IDENT IS NULL'
,p_item_default_type=>'SQL_QUERY'
,p_prompt=>'Item Title'
,p_source=>'ITEM_TITLE'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>30
,p_cMaxlength=>200
,p_field_template=>wwv_flow_api.id(64169289497924891929)
,p_item_template_options=>'#DEFAULT#'
,p_is_persistent=>'N'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'N'
,p_attribute_02=>'N'
,p_attribute_04=>'TEXT'
,p_attribute_05=>'BOTH'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(65475443949034752086)
,p_name=>'P3_ITEM_WIDTH'
,p_source_data_type=>'NUMBER'
,p_is_required=>true
,p_item_sequence=>50
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_default=>'SELECT DEFAULT_WIDTH FROM T_DASHBOARD_ITEM_TYPES WHERE TYPE_ID = :P3_TYPE_ID AND :P3_ITEM_IDENT IS NULL'
,p_item_default_type=>'SQL_QUERY'
,p_prompt=>'Item Width'
,p_source=>'ITEM_WIDTH'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    ROWNUM AS D,',
'    ROWNUM AS R',
'FROM',
'    DUAL',
'CONNECT BY',
'    ROWNUM <= 12'))
,p_cHeight=>1
,p_field_template=>wwv_flow_api.id(64169289497924891929)
,p_item_template_options=>'#DEFAULT#'
,p_is_persistent=>'N'
,p_lov_display_extra=>'NO'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'NONE'
,p_attribute_02=>'N'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(65475444007924752087)
,p_name=>'P3_ITEM_HEIGHT'
,p_source_data_type=>'NUMBER'
,p_is_required=>true
,p_item_sequence=>60
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_default=>'SELECT DEFAULT_HEIGHT FROM T_DASHBOARD_ITEM_TYPES WHERE TYPE_ID = :P3_TYPE_ID AND :P3_ITEM_IDENT IS NULL'
,p_item_default_type=>'SQL_QUERY'
,p_prompt=>'Item Height'
,p_source=>'ITEM_HEIGHT'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    ROWNUM AS D,',
'    ROWNUM AS R',
'FROM',
'    DUAL',
'CONNECT BY',
'    ROWNUM <= 12'))
,p_cHeight=>1
,p_begin_on_new_line=>'N'
,p_field_template=>wwv_flow_api.id(64169289497924891929)
,p_item_template_options=>'#DEFAULT#'
,p_is_persistent=>'N'
,p_lov_display_extra=>'NO'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'NONE'
,p_attribute_02=>'N'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(65475444089942752088)
,p_name=>'P3_ITEM_ORDER_NUMBER'
,p_source_data_type=>'NUMBER'
,p_item_sequence=>70
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_default=>'SELECT NVL(MAX(ITEM_ORDER_NUMBER),0)+1 FROM T_DASHBOARD_ITEMS WHERE DASHBOARD_IDENT = :P3_DASHBOARD_IDENT'
,p_item_default_type=>'SQL_QUERY'
,p_source=>'ITEM_ORDER_NUMBER'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_HIDDEN'
,p_is_persistent=>'N'
,p_protection_level=>'I'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'Y'
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(65475444267013752089)
,p_name=>'P3_TYPE_ID'
,p_source_data_type=>'VARCHAR2'
,p_item_sequence=>10
,p_item_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_item_source_plug_id=>wwv_flow_api.id(65475442937030752076)
,p_source=>'TYPE_ID'
,p_source_type=>'REGION_SOURCE_COLUMN'
,p_display_as=>'NATIVE_HIDDEN'
,p_is_persistent=>'N'
,p_protection_level=>'S'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'Y'
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(65502199753879795451)
,p_name=>'Cancel Dialog'
,p_event_sequence=>10
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(65475442837219752075)
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(65502199801078795452)
,p_event_id=>wwv_flow_api.id(65502199753879795451)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_DIALOG_CANCEL'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(65502199173692795445)
,p_process_sequence=>10
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Create'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'PKG_DASHBOARD_MGMT.ADD_ITEM(',
'    P_IN_DASHBOARD_IDENT     => :P3_DASHBOARD_IDENT,',
'    P_IN_TYPE_ID             => :P3_TYPE_ID,',
'    P_IN_ITEM_TITLE          => :P3_ITEM_TITLE,',
'    P_IN_ITEM_WIDTH          => :P3_ITEM_WIDTH,',
'    P_IN_ITEM_HEIGHT         => :P3_ITEM_HEIGHT,',
'    P_IN_ITEM_ORDER_NUMBER   => :P3_ITEM_ORDER_NUMBER,',
'    P_IN_ATTRIBUTE_01        => COALESCE(:P3_CHART_TYPE,:P3_MAP_TOUR,:P3_SAMPLE_TYPE),',
'    P_IN_ATTRIBUTE_02        => NULL,',
'    P_IN_ATTRIBUTE_03        => NULL,',
'    P_IN_ATTRIBUTE_04        => NULL,',
'    P_IN_ATTRIBUTE_05        => NULL',
');'))
,p_process_clob_language=>'PLSQL'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
,p_process_when_button_id=>wwv_flow_api.id(65475444576951752092)
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(65502199187405795446)
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Edit'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'PKG_DASHBOARD_MGMT.EDIT_ITEM(',
'    P_IN_ITEM_IDENT          => :P3_ITEM_IDENT,',
'    P_IN_TYPE_ID             => :P3_TYPE_ID,',
'    P_IN_ITEM_TITLE          => :P3_ITEM_TITLE,',
'    P_IN_ITEM_WIDTH          => :P3_ITEM_WIDTH,',
'    P_IN_ITEM_HEIGHT         => :P3_ITEM_HEIGHT,',
'    P_IN_ITEM_ORDER_NUMBER   => :P3_ITEM_ORDER_NUMBER,',
'    P_IN_ATTRIBUTE_01        => COALESCE(:P3_CHART_TYPE,:P3_MAP_TOUR,:P3_SAMPLE_TYPE),',
'    P_IN_ATTRIBUTE_02        => NULL,',
'    P_IN_ATTRIBUTE_03        => NULL,',
'    P_IN_ATTRIBUTE_04        => NULL,',
'    P_IN_ATTRIBUTE_05        => NULL',
');'))
,p_process_clob_language=>'PLSQL'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
,p_process_when_button_id=>wwv_flow_api.id(65502198893857795443)
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(65502199340847795447)
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>'PKG_DASHBOARD_MGMT.DELETE_ITEM(P_IN_ITEM_IDENT => :P3_ITEM_IDENT);'
,p_process_clob_language=>'PLSQL'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
,p_process_when_button_id=>wwv_flow_api.id(65475444401405752091)
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(65502199632615795450)
,p_process_sequence=>40
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_SESSION_STATE'
,p_process_name=>'Clear Cache'
,p_attribute_01=>'CLEAR_CACHE_CURRENT_PAGE'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(65502199505266795449)
,p_process_sequence=>50
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_CLOSE_WINDOW'
,p_process_name=>'Close Dialog'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
);
wwv_flow_api.create_page_process(
 p_id=>wwv_flow_api.id(65475443514536752082)
,p_process_sequence=>10
,p_process_point=>'BEFORE_HEADER'
,p_region_id=>wwv_flow_api.id(65475442937030752076)
,p_process_type=>'NATIVE_FORM_INIT'
,p_process_name=>'Initialize form Item Settings'
,p_error_display_location=>'INLINE_IN_NOTIFICATION'
);
wwv_flow_api.component_end;
end;
/
