prompt --application/pages/page_00006
begin
--   Manifest
--     PAGE: 00006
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
 p_id=>6
,p_user_interface_id=>wwv_flow_api.id(64169313142779891950)
,p_name=>'Use APEX Components inside'
,p_alias=>'USE-APEX-COMPONENTS-INSIDE'
,p_step_title=>'Use APEX Components inside'
,p_autocomplete_on_off=>'OFF'
,p_inline_css=>wwv_flow_string.join(wwv_flow_t_varchar2(
'.t-Header, .t-Footer {',
'  display: none !important;',
'}',
'',
'.t-Body {',
'  --ut-body-main-background-color: #fff;',
'  --ut-body-content-padding-y: 0px;',
'  --ut-body-content-padding-x: 0px;',
'}',
''))
,p_step_template=>wwv_flow_api.id(64169186649259891850)
,p_page_template_options=>'#DEFAULT#'
,p_last_updated_by=>'RONNYWEISS@OUTLOOK.COM'
,p_last_upd_yyyymmddhh24miss=>'20210520210232'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(6717281558401140501)
,p_plug_name=>'IR'
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_api.id(64169226684530891880)
,p_plug_display_sequence=>10
,p_include_in_reg_disp_sel_yn=>'Y'
,p_query_type=>'SQL'
,p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    ROWNUM AS ID,',
'    SYSDATE - ROWNUM AS TS_START,',
'    SYSDATE - ROWNUM + 1 AS TS_END,',
'    ROUND(',
'        DBMS_RANDOM.VALUE(',
'            1,',
'            100',
'        ),',
'        2',
'    ) AS VALUE',
'FROM',
'    DUAL',
'CONNECT BY',
'    ROWNUM <= 20'))
,p_plug_source_type=>'NATIVE_IR'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_plug_display_condition_type=>'VAL_OF_ITEM_IN_COND_EQ_COND2'
,p_plug_display_when_condition=>'P6_TYPE'
,p_plug_display_when_cond2=>'ir'
,p_prn_content_disposition=>'ATTACHMENT'
,p_prn_units=>'INCHES'
,p_prn_paper_size=>'LETTER'
,p_prn_width=>11
,p_prn_height=>8.5
,p_prn_orientation=>'HORIZONTAL'
,p_prn_page_header=>'IR'
,p_prn_page_header_font_color=>'#000000'
,p_prn_page_header_font_family=>'Helvetica'
,p_prn_page_header_font_weight=>'normal'
,p_prn_page_header_font_size=>'12'
,p_prn_page_footer_font_color=>'#000000'
,p_prn_page_footer_font_family=>'Helvetica'
,p_prn_page_footer_font_weight=>'normal'
,p_prn_page_footer_font_size=>'12'
,p_prn_header_bg_color=>'#EEEEEE'
,p_prn_header_font_color=>'#000000'
,p_prn_header_font_family=>'Helvetica'
,p_prn_header_font_weight=>'bold'
,p_prn_header_font_size=>'10'
,p_prn_body_bg_color=>'#FFFFFF'
,p_prn_body_font_color=>'#000000'
,p_prn_body_font_family=>'Helvetica'
,p_prn_body_font_weight=>'normal'
,p_prn_body_font_size=>'10'
,p_prn_border_width=>.5
,p_prn_page_header_alignment=>'CENTER'
,p_prn_page_footer_alignment=>'CENTER'
,p_prn_border_color=>'#666666'
);
wwv_flow_api.create_worksheet(
 p_id=>wwv_flow_api.id(6717281678555140502)
,p_max_row_count=>'1000000'
,p_pagination_type=>'ROWS_X_TO_Y'
,p_pagination_display_pos=>'BOTTOM_RIGHT'
,p_report_list_mode=>'TABS'
,p_lazy_loading=>false
,p_show_detail_link=>'N'
,p_show_notify=>'Y'
,p_download_formats=>'CSV:HTML:XLSX:PDF'
,p_enable_mail_download=>'Y'
,p_owner=>'RONNYWEISS@OUTLOOK.COM'
,p_internal_uid=>6717281678555140502
);
wwv_flow_api.create_worksheet_column(
 p_id=>wwv_flow_api.id(6717283257984140518)
,p_db_column_name=>'ID'
,p_display_order=>10
,p_column_identifier=>'N'
,p_column_label=>'ID'
,p_column_type=>'NUMBER'
,p_column_alignment=>'RIGHT'
);
wwv_flow_api.create_worksheet_column(
 p_id=>wwv_flow_api.id(6717283407310140520)
,p_db_column_name=>'VALUE'
,p_display_order=>30
,p_column_identifier=>'P'
,p_column_label=>'Value'
,p_column_type=>'NUMBER'
,p_column_alignment=>'RIGHT'
);
wwv_flow_api.create_worksheet_column(
 p_id=>wwv_flow_api.id(6717283540495140521)
,p_db_column_name=>'TS_START'
,p_display_order=>40
,p_column_identifier=>'Q'
,p_column_label=>'Start'
,p_column_type=>'DATE'
,p_column_alignment=>'CENTER'
,p_tz_dependent=>'N'
);
wwv_flow_api.create_worksheet_column(
 p_id=>wwv_flow_api.id(6717283614977140522)
,p_db_column_name=>'TS_END'
,p_display_order=>50
,p_column_identifier=>'R'
,p_column_label=>'End'
,p_column_type=>'DATE'
,p_column_alignment=>'CENTER'
,p_tz_dependent=>'N'
);
wwv_flow_api.create_worksheet_rpt(
 p_id=>wwv_flow_api.id(6717293308394142189)
,p_application_user=>'APXWS_DEFAULT'
,p_report_seq=>10
,p_report_alias=>'67172934'
,p_status=>'PUBLIC'
,p_is_default=>'Y'
,p_report_columns=>'TYPE_ATTRIBUTE_01_C:ID:VALUE:TS_START:TS_END'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(6717283783891140523)
,p_plug_name=>'Items'
,p_region_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_api.id(64169201102586891861)
,p_plug_display_sequence=>10
,p_include_in_reg_disp_sel_yn=>'Y'
,p_plug_display_point=>'REGION_POSITION_07'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_attribute_01=>'N'
,p_attribute_02=>'HTML'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(6717284885417140534)
,p_plug_name=>'Jet Chart'
,p_region_name=>'jetchart'
,p_region_template_options=>'#DEFAULT#'
,p_escape_on_http_output=>'Y'
,p_plug_template=>wwv_flow_api.id(64169201102586891861)
,p_plug_display_sequence=>20
,p_include_in_reg_disp_sel_yn=>'Y'
,p_plug_source_type=>'NATIVE_JET_CHART'
,p_plug_query_num_rows=>15
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_plug_display_condition_type=>'VAL_OF_ITEM_IN_COND_EQ_COND2'
,p_plug_display_when_condition=>'P6_TYPE'
,p_plug_display_when_cond2=>'jetchart'
,p_plug_header=>wwv_flow_string.join(wwv_flow_t_varchar2(
'<style>',
'#jetchart_jet {',
'  height: 100vh !important;',
'}',
'</style>'))
);
wwv_flow_api.create_jet_chart(
 p_id=>wwv_flow_api.id(6717284973639140535)
,p_region_id=>wwv_flow_api.id(6717284885417140534)
,p_chart_type=>'bar'
,p_height=>'440'
,p_animation_on_display=>'auto'
,p_animation_on_data_change=>'auto'
,p_orientation=>'vertical'
,p_data_cursor=>'auto'
,p_data_cursor_behavior=>'auto'
,p_hide_and_show_behavior=>'withRescale'
,p_hover_behavior=>'dim'
,p_stack=>'off'
,p_stack_label=>'off'
,p_connect_nulls=>'Y'
,p_value_position=>'auto'
,p_sorting=>'label-asc'
,p_fill_multi_series_gaps=>true
,p_zoom_and_scroll=>'delayed'
,p_initial_zooming=>'none'
,p_tooltip_rendered=>'Y'
,p_show_series_name=>true
,p_show_group_name=>true
,p_show_value=>true
,p_show_label=>true
,p_show_row=>true
,p_show_start=>true
,p_show_end=>true
,p_show_progress=>true
,p_show_baseline=>true
,p_legend_rendered=>'on'
,p_legend_position=>'auto'
,p_overview_rendered=>'off'
,p_horizontal_grid=>'auto'
,p_vertical_grid=>'auto'
,p_gauge_orientation=>'circular'
,p_gauge_plot_area=>'on'
,p_show_gauge_value=>true
);
wwv_flow_api.create_jet_chart_series(
 p_id=>wwv_flow_api.id(6717285093054140536)
,p_chart_id=>wwv_flow_api.id(6717284973639140535)
,p_seq=>10
,p_name=>'Chart'
,p_data_source_type=>'SQL'
,p_data_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    ROWNUM AS VALUE,',
'    ''label'' AS LABEL',
'FROM',
'    DUAL',
'CONNECT BY',
'    LEVEL <= 12'))
,p_items_value_column_name=>'VALUE'
,p_items_label_column_name=>'LABEL'
,p_assigned_to_y2=>'off'
,p_items_label_rendered=>false
,p_items_label_display_as=>'PERCENT'
,p_threshold_display=>'onIndicator'
);
wwv_flow_api.create_jet_chart_axis(
 p_id=>wwv_flow_api.id(6717285220872140538)
,p_chart_id=>wwv_flow_api.id(6717284973639140535)
,p_axis=>'y'
,p_is_rendered=>'on'
,p_format_type=>'decimal'
,p_decimal_places=>0
,p_format_scaling=>'none'
,p_scaling=>'linear'
,p_baseline_scaling=>'zero'
,p_position=>'auto'
,p_major_tick_rendered=>'on'
,p_minor_tick_rendered=>'off'
,p_tick_label_rendered=>'on'
,p_zoom_order_seconds=>false
,p_zoom_order_minutes=>false
,p_zoom_order_hours=>false
,p_zoom_order_days=>false
,p_zoom_order_weeks=>false
,p_zoom_order_months=>false
,p_zoom_order_quarters=>false
,p_zoom_order_years=>false
);
wwv_flow_api.create_jet_chart_axis(
 p_id=>wwv_flow_api.id(6717285190902140537)
,p_chart_id=>wwv_flow_api.id(6717284973639140535)
,p_axis=>'x'
,p_is_rendered=>'on'
,p_format_scaling=>'auto'
,p_scaling=>'linear'
,p_baseline_scaling=>'zero'
,p_major_tick_rendered=>'on'
,p_minor_tick_rendered=>'off'
,p_tick_label_rendered=>'on'
,p_tick_label_rotation=>'auto'
,p_tick_label_position=>'outside'
,p_zoom_order_seconds=>false
,p_zoom_order_minutes=>false
,p_zoom_order_hours=>false
,p_zoom_order_days=>false
,p_zoom_order_weeks=>false
,p_zoom_order_months=>false
,p_zoom_order_quarters=>false
,p_zoom_order_years=>false
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(6717285373963140539)
,p_plug_name=>'Maps'
,p_region_name=>'map'
,p_region_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_api.id(64169201102586891861)
,p_plug_display_sequence=>30
,p_include_in_reg_disp_sel_yn=>'Y'
,p_query_type=>'SQL'
,p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    ''POI '' || ROWNUM AS POI,',
'    ROUND(',
'        DBMS_RANDOM.VALUE(',
'            - 60,',
'            60',
'        )',
'    ) AS LONGITUDE,',
'    ROUND(',
'        DBMS_RANDOM.VALUE(',
'            - 60,',
'            60',
'        )',
'    ) AS LATITUDE',
'FROM',
'    DUAL',
'CONNECT BY',
'    ROWNUM <= 30'))
,p_lazy_loading=>true
,p_plug_source_type=>'NATIVE_MAP_REGION'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_plug_display_condition_type=>'VAL_OF_ITEM_IN_COND_EQ_COND2'
,p_plug_display_when_condition=>'P6_TYPE'
,p_plug_display_when_cond2=>'map'
,p_plug_header=>wwv_flow_string.join(wwv_flow_t_varchar2(
'<style>',
'#map_map_region > .a-MapRegion-container {',
'  height: 100vh !important;',
'}',
'#map_legend {',
' display:none;',
'}',
'</style>'))
);
wwv_flow_api.create_map_region(
 p_id=>wwv_flow_api.id(6717286010771140546)
,p_region_id=>wwv_flow_api.id(6717285373963140539)
,p_height=>400
,p_navigation_bar_type=>'NONE'
,p_init_position_zoom_type=>'QUERY_RESULTS'
,p_layer_messages_position=>'BELOW'
,p_legend_position=>'END'
,p_features=>'MOUSEWHEEL_ZOOM:RECTANGLE_ZOOM:SCALE_BAR:INFINITE_MAP'
);
wwv_flow_api.create_map_region_layer(
 p_id=>wwv_flow_api.id(6717286135777140547)
,p_map_region_id=>wwv_flow_api.id(6717286010771140546)
,p_name=>'POIs'
,p_layer_type=>'POINT'
,p_display_sequence=>10
,p_location=>'LOCAL'
,p_query_type=>'SQL'
,p_layer_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    ''POI '' || ROWNUM AS POI,',
'    ROUND(',
'        DBMS_RANDOM.VALUE(',
'            - 60,',
'            60',
'        )',
'    ) AS LONGITUDE,',
'    ROUND(',
'        DBMS_RANDOM.VALUE(',
'            - 60,',
'            60',
'        )',
'    ) AS LATITUDE',
'FROM',
'    DUAL',
'CONNECT BY',
'    ROWNUM <= 30'))
,p_has_spatial_index=>false
,p_geometry_column_data_type=>'LONLAT_COLUMNS'
,p_longitude_column=>'LONGITUDE'
,p_latitude_column=>'LATITUDE'
,p_point_display_type=>'SVG'
,p_point_svg_shape=>'Default'
,p_feature_clustering=>false
,p_tooltip_adv_formatting=>false
,p_info_window_adv_formatting=>false
,p_display_in_legend=>false
);
wwv_flow_api.create_page_item(
 p_id=>wwv_flow_api.id(6717283850876140524)
,p_name=>'P6_TYPE'
,p_item_sequence=>10
,p_item_plug_id=>wwv_flow_api.id(6717283783891140523)
,p_use_cache_before_default=>'NO'
,p_display_as=>'NATIVE_HIDDEN'
,p_is_persistent=>'N'
,p_protection_level=>'S'
,p_encrypt_session_state_yn=>'N'
,p_attribute_01=>'Y'
);
wwv_flow_api.component_end;
end;
/
