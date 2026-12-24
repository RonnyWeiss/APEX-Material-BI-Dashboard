prompt --application/shared_components/user_interface/themes
begin
--   Manifest
--     THEME: 55310
--   Manifest End
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_theme(
 p_id=>wwv_flow_api.id(64169293388554891933)
,p_theme_id=>42
,p_theme_name=>'Universal Theme'
,p_theme_internal_name=>'UNIVERSAL_THEME'
,p_ui_type_name=>'DESKTOP'
,p_navigation_type=>'L'
,p_nav_bar_type=>'LIST'
,p_reference_id=>4070917134413059350
,p_is_locked=>false
,p_default_page_template=>wwv_flow_api.id(64169193448475891854)
,p_default_dialog_template=>wwv_flow_api.id(64169189117779891852)
,p_error_template=>wwv_flow_api.id(64169181257207891846)
,p_printer_friendly_template=>wwv_flow_api.id(64169193448475891854)
,p_breadcrumb_display_point=>'REGION_POSITION_01'
,p_sidebar_display_point=>'REGION_POSITION_02'
,p_login_template=>wwv_flow_api.id(64169181257207891846)
,p_default_button_template=>wwv_flow_api.id(64169290639049891930)
,p_default_region_template=>wwv_flow_api.id(64169228547449891882)
,p_default_chart_template=>wwv_flow_api.id(64169228547449891882)
,p_default_form_template=>wwv_flow_api.id(64169228547449891882)
,p_default_reportr_template=>wwv_flow_api.id(64169228547449891882)
,p_default_tabform_template=>wwv_flow_api.id(64169228547449891882)
,p_default_wizard_template=>wwv_flow_api.id(64169228547449891882)
,p_default_menur_template=>wwv_flow_api.id(64169237942975891889)
,p_default_listr_template=>wwv_flow_api.id(64169228547449891882)
,p_default_irr_template=>wwv_flow_api.id(64169226684530891880)
,p_default_report_template=>wwv_flow_api.id(64169257400515891903)
,p_default_label_template=>wwv_flow_api.id(64169289497924891929)
,p_default_menu_template=>wwv_flow_api.id(64169292053673891931)
,p_default_calendar_template=>wwv_flow_api.id(64169292168068891932)
,p_default_list_template=>wwv_flow_api.id(64169273841544891917)
,p_default_nav_list_template=>wwv_flow_api.id(64169285272809891925)
,p_default_top_nav_list_temp=>wwv_flow_api.id(64169285272809891925)
,p_default_side_nav_list_temp=>wwv_flow_api.id(64169280207378891922)
,p_default_nav_list_position=>'SIDE'
,p_default_dialogbtnr_template=>wwv_flow_api.id(64169202117904891861)
,p_default_dialogr_template=>wwv_flow_api.id(64169201102586891861)
,p_default_option_label=>wwv_flow_api.id(64169289497924891929)
,p_default_required_label=>wwv_flow_api.id(64169289818759891929)
,p_default_page_transition=>'NONE'
,p_default_popup_transition=>'NONE'
,p_default_navbar_list_template=>wwv_flow_api.id(64169279822017891921)
,p_file_prefix => nvl(wwv_flow_application_install.get_static_theme_file_prefix(42),'#IMAGE_PREFIX#themes/theme_42/21.2/')
,p_files_version=>68
,p_icon_library=>'FONTAPEX'
,p_javascript_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(
'#IMAGE_PREFIX#libraries/apex/#MIN_DIRECTORY#widget.stickyWidget#MIN#.js?v=#APEX_VERSION#',
'#THEME_IMAGES#js/theme42#MIN#.js?v=#APEX_VERSION#'))
,p_css_file_urls=>'#THEME_IMAGES#css/Core#MIN#.css?v=#APEX_VERSION#'
);
wwv_flow_api.component_end;
end;
/
