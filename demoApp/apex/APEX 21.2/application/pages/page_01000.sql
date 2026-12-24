prompt --application/pages/page_01000
begin
--   Manifest
--     PAGE: 01000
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
 p_id=>1000
,p_user_interface_id=>wwv_flow_api.id(64169313142779891950)
,p_name=>'What''s possible?'
,p_alias=>'MATERIAL-BI-DASHBOARD-PLUG-IN'
,p_step_title=>'What''s possible?'
,p_autocomplete_on_off=>'OFF'
,p_inline_css=>wwv_flow_string.join(wwv_flow_t_varchar2(
'.t-Footer {',
'  display:none;',
'}',
''))
,p_step_template=>wwv_flow_api.id(64169175336387891841)
,p_page_template_options=>'#DEFAULT#'
,p_last_updated_by=>'RONNY'
,p_last_upd_yyyymmddhh24miss=>'20261218092023'
);
wwv_flow_api.create_page_plug(
 p_id=>wwv_flow_api.id(46913722488269101672)
,p_plug_name=>'Material BI Dashboard'
,p_region_name=>'dashboard'
,p_region_template_options=>'#DEFAULT#:js-showMaximizeButton:t-Region--scrollBody'
,p_plug_template=>wwv_flow_api.id(64169228547449891882)
,p_plug_display_sequence=>30
,p_plug_new_grid_row=>false
,p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'JSON_OBJECT(',
'  ''itemID'' VALUE ''calendar'',',
'  ''itemType'' VALUE ''calendar'',',
'  ''title'' VALUE ''Event Calendar'',',
'  /* icon of the title */',
'  ''titleIcon'' VALUE ''fa-calendar-o'',',
'  ''colSpan'' VALUE 4,',
'  ''height'' VALUE 400,',
'  ''optionsLink'' VALUE APEX_PAGE.GET_URL(P_PAGE => 1010),',
'  ''optionsLinkIcon'' VALUE ''fa-gear'',',
'  ''itemData'' VALUE (SELECT JSON_ARRAYAGG(',
'    JSON_OBJECT(',
'      ''title'' VALUE ''Event '' || ROWNUM,',
'      ''start'' VALUE TRUNC(SYSDATE,''MM'')+ROWNUM+ROUND(DBMS_RANDOM.VALUE(1,20))/24,',
'      ''end'' VALUE TRUNC(SYSDATE,''MM'')+ROWNUM+ROUND(DBMS_RANDOM.VALUE(21,23))/24,',
'      ''color'' VALUE pkg_dashboard_mgmt.get_palette_color(rownum),',
'      ''textColor'' VALUE ''white'',',
'      ''url'' VALUE ''https://linktr.ee/ronny.weiss'',',
'      ''details'' VALUE ''Here are details for event '' || ROWNUM',
'    RETURNING BLOB)',
'  RETURNING BLOB) FROM DUAL CONNECT BY ROWNUM <= 30)',
'  RETURNING BLOB) AS JSON_BLOB FROM DUAL',
'UNION ALL',
'SELECT',
'/*item is loaded sync (card)*/',
' JSON_OBJECT(',
'  ''itemID'' VALUE ''cards'',',
'  ''itemType'' VALUE ''card'',',
'  ''titleBackColor'' VALUE ''hsl('' || MOD(ROUND(DBMS_RANDOM.VALUE(20,300)),350) || '', 85%, 95%)'',',
'  ''title'' VALUE ''KPI Cards'',',
'  /* icon of the title */',
'  ''titleIcon'' VALUE ''fa-cube'',',
'  ''colSpan'' VALUE 2,',
'  ''height'' VALUE 165,',
'  ''oversize'' VALUE 1,',
'  ''optionsLink'' VALUE APEX_PAGE.GET_URL(P_PAGE => 1010),',
'  ''optionsLinkIcon'' VALUE ''fa-gear'',',
'  ''itemData'' VALUE JSON_OBJECT(',
'   /*icon of the card*/',
'   ''icon'' VALUE ''https://raw.githubusercontent.com/RonnyWeiss/APEX-Advent-Calendar/master/img/thumb/0''||ROWNUM||''.jpg'',',
'   /*icon color of the card*/',
'   ''iconColor'' VALUE ''white'',',
'   /*background color of the card*/',
'   ''iconBackColor'' VALUE NULL,',
'   /*value that is shown*/',
'   ''value'' VALUE ROUND(DBMS_RANDOM.VALUE(80,90))||''%'',',
'   /*footer text*/',
'   ''footer'' VALUE ''This is a Dashboard KPI Card'',',
'   ''link'' VALUE ''https://linktr.ee/ronny.weiss''',
' RETURNING BLOB) RETURNING BLOB) FROM DUAL CONNECT BY ROWNUM<=2',
' UNION ALL',
'SELECT',
'/*item is loaded sync (map)*/',
' JSON_OBJECT(',
'  ''itemID'' VALUE ''map'',',
'  ''itemType'' VALUE ''map'',',
'  ''title'' VALUE ''D3 Map Region'',',
'  /* icon of the title */',
'  ''titleIcon'' VALUE ''fa-globe'',',
'  ''colSpan'' VALUE 4,',
'  ''height'' VALUE 400,',
'  ''optionsLink'' VALUE APEX_PAGE.GET_URL(P_PAGE => 1010),',
'  ''optionsLinkIcon'' VALUE ''fa-gear'',',
'  ''itemConfig'' VALUE JSON_OBJECT(',
'   --enable globe rotation',
'   ''tourEnabled'' VALUE 1',
'   RETURNING BLOB),',
'  /*data of the item here it''s for card item*/',
'  ''itemData'' VALUE (SELECT JSON_ARRAYAGG(JSON_OBJECT(',
'    ''radius'' VALUE ROUND(DBMS_RANDOM.VALUE(8,15)),',
'    ''latitude'' VALUE ROUND(DBMS_RANDOM.VALUE(-60,60)),',
'    ''longitude'' VALUE ROUND(DBMS_RANDOM.VALUE(-180,180)),',
'    ''color'' VALUE pkg_dashboard_mgmt.get_palette_color(rownum),',
'    ''tooltip'' VALUE ''This is tooltip '' || ROWNUM,',
'    ''link'' VALUE ''https://linktr.ee/ronny.weiss''',
'    RETURNING BLOB) RETURNING BLOB) FROM DUAL CONNECT BY ROWNUM <=55) ',
'  RETURNING BLOB) FROM DUAL',
' UNION ALL',
' SELECT',
'/*item is loaded async (chart)*/',
' JSON_OBJECT(',
'  ''itemType'' VALUE ''chart'',',
'  /*id of the chart only needed when using async load*/',
'  ''itemID'' VALUE ROWNUM,',
'  ''title'' VALUE ''Charts (Area-Spline and many others)'',',
'  /* icon of the title */',
'  ''titleIcon'' VALUE ''fa-area-chart'',',
'  ''colSpan'' VALUE 4,',
'  ''height'' VALUE 400,',
'  ''isMarked'' VALUE 1,',
'  ''optionsLink'' VALUE APEX_PAGE.GET_URL(P_PAGE => 1010),',
'  ''optionsLinkIcon'' VALUE ''fa-gear'',',
'  /*refresh time in seconds for item - only avail for async load[num]*/',
'  ''refresh'' VALUE 60,',
'  /*hint that item is loaded async*/',
'  ''isAsync'' VALUE 1',
'  RETURNING BLOB) AS JSON_BLOB FROM DUAL',
'UNION ALL',
'SELECT',
'/*item is loaded sync (html)*/',
' JSON_OBJECT(',
'  ''itemID'' VALUE ''html'',',
'  ''itemType'' VALUE ''html'',',
'  ''title'' VALUE ''HTML Region (Slideshow with Autoplay)'',',
'  /* icon of the title */',
'  ''titleIcon'' VALUE ''fa-code'',',
'  ''colSpan'' VALUE 4,',
'  ''height'' VALUE 400,',
'  /*data of the item here it''s for card item*/',
'  ''itemData'' VALUE (SELECT JSON_ARRAY(',
'    JSON_OBJECT(',
'      ''html'' VALUE ''<p>Here you can add escaped text or HTML (Need disable Escaping):</p><iframe style="width:100%;border:none;height:290px" src="https://www.youtube.com/embed/vqz8c4ZP3Wg"></iframe>'',',
'      ''duration'' VALUE 20',
'    RETURNING BLOB),',
'    JSON_OBJECT(',
'      ''html'' VALUE ''<p>Here you can add escaped text or HTML (Need disable Escaping):</p><iframe style="width:100%;border:none;height:290px" src="https://www.youtube.com/embed/o2hOoQmy1CU"></iframe>'',',
'      ''duration'' VALUE 20',
'    RETURNING BLOB)',
'  RETURNING BLOB) FROM DUAL)',
'  RETURNING BLOB) FROM DUAL',
'UNION ALL',
'SELECT',
'/*item is loaded sync (list)*/',
' JSON_OBJECT(',
'  ''itemID'' VALUE ''list'',',
'  /*type of the item (chart,html,card,list)*/',
'  ''itemType'' VALUE ''list'',',
'  /*title of the item*/',
'  ''title'' VALUE ''Item Lists'',',
'  /* icon of the title */',
'  ''titleIcon'' VALUE ''fa-list'',',
'  /*width per chart between 1 and 12 [num]*/',
'  ''colSpan'' VALUE 4,',
'  /*height of the chart [num]*/',
'  ''height'' VALUE 210,',
'  ''optionsLink'' VALUE APEX_PAGE.GET_URL(P_PAGE => 1010),',
'  ''optionsLinkIcon'' VALUE ''fa-gear'',',
'  /*data of the item here it''s for card item*/',
'  ''itemData'' VALUE (SELECT JSON_ARRAYAGG(JSON_OBJECT(',
'   /*title of the list item*/ ',
'   ''title'' VALUE ''List item '' || ROWNUM,',
'   /*text of the list item*/',
'   ''text'' VALUE ''This is a list item. You can set font-apex or images as icons'',',
'   /*icon of the card*/',
'   ''icon'' VALUE ''fa-apex'',',
'   /*icon color of the card*/',
'   ''iconColor'' VALUE ''white'',',
'   /*background color of the card*/',
'   ''iconBackColor'' VALUE NULL,',
'   ''link'' VALUE ''https://linktr.ee/ronny.weiss''',
'    RETURNING BLOB) RETURNING BLOB) FROM DUAL CONNECT BY ROWNUM <=3) ',
'  RETURNING BLOB) AS JSON_BLOB FROM DUAL',
'UNION ALL',
'SELECT',
' JSON_OBJECT(',
'  /*id of the item needed when use async load and dragndrop*/',
'  ''itemID'' VALUE ''noteitem1'',',
'  /*type of the item (chart,html,card,list...)*/',
'  ''itemType'' VALUE ''note'',',
'  /*title of the item*/',
'  ''title'' VALUE ''Here you can add and save short notes'',',
'  /*width per chart between 1 and 12 [num]*/',
'  ''colSpan'' VALUE 4,',
'  /*height of the chart [num]*/',
'  ''height'' VALUE 235,',
'  /* stored notes or text it can be directly text on itemData or JSON */',
'  --''itemData'' VALUE ''<div><b>Here you can enter notes or tasks that need to be done</b></div><div><b><br></b></div><div><div><ol><li><strike>Cleanup the kitchen</strike></li><li>Weekly shopping</li><li><b>Call grandma</b></li><li><br></li></ol></div'
||'></div>''',
'    ''itemData'' VALUE JSON_OBJECT ( ''text'' VALUE ''<div><b>Here you can enter notes or tasks that need to be done</b></div><div><b><br></b></div><div><div><ol><li><strike>Cleanup the kitchen</strike></li><li>Weekly shopping</li><li><b>Call grandma</b><'
||'/li><li><br></li></ol></div></div>'' RETURNING BLOB )',
'  RETURNING BLOB) AS JSON_BLOB FROM DUAL',
'UNION ALL',
'SELECT',
'JSON_OBJECT ( ',
'  ''itemID'' VALUE ''piechart'',',
'  /*title of the item*/',
'  ''title'' VALUE ''Pie Chart'',',
'  /* icon of the title */',
'  ''titleIcon'' VALUE ''fa-pie-chart'',',
'  ''itemType'' VALUE ''chart'',',
'  ''titleBackColor'' VALUE ''hsl('' || MOD(ROUND(DBMS_RANDOM.VALUE(20,300)),350) || '', 85%, 95%)'',',
'  /*width per chart between 1 and 12 [num]*/',
'  ''colSpan'' VALUE 2,',
'  ''height'' VALUE 190,',
'  ''optionsLink'' VALUE APEX_PAGE.GET_URL(P_PAGE => 1010),',
'  ''optionsLinkIcon'' VALUE ''fa-gear'',',
'  ''itemConfig'' VALUE JSON_OBJECT(',
'   ''legendShow'' VALUE 1,',
'   ''legendPosition'' VALUE ''right'',',
'   ''paddingBottom'' VALUE 5,',
'   ''paddingTop'' VALUE 5,',
'   ''xShow'' VALUE 0',
'   RETURNING BLOB),',
'  ''itemData'' VALUE (SELECT JSON_ARRAYAGG(JSON_OBJECT(',
'   --ID that references the series [alphanum]',
'   ''seriesID'' VALUE ''Series '' || SERIES_ID,',
'   --ID that references the group [alphanum]',
'   ''groupID'' VALUE 2,',
'   --label of the series [string]',
'   ''label'' VALUE ''Series '' || SERIES_ID,',
'   --set if series is y or y2 axis',
'   ''yAxis'' VALUE ''y'',',
'   --type of the chart (bar, line, area, area-spline, bubble, donut, gauge, pie, radar, scatter, spline, step, area-step)',
'   ''type'' VALUE ''pie'',',
'   --link when point of series is clicked',
'   ''link'' VALUE ''https://linktr.ee/ronny.weiss'',',
'    --color of series e.g #ff0000',
'   ''color'' VALUE NULL,',
'   --data for x axis',
'   ''x'' VALUE X,',
'   --data for y axis [num]',
'   ''y'' VALUE Y * SERIES_ID RETURNING BLOB) RETURNING BLOB)',
'   FROM ( SELECT ''Val '' || ROWNUM AS X, ROUND(DBMS_RANDOM.VALUE(1,100)) AS Y FROM DUAL CONNECT BY ROWNUM <= 10 )',
'   JOIN ( SELECT ROWNUM AS SERIES_ID FROM DUAL CONNECT BY ROWNUM <= 3 ) SERIES',
'   ON 1 = 1)',
'  RETURNING BLOB ) AS JSON_BLOB',
'FROM DUAL',
'UNION ALL',
'SELECT',
'/*item is loaded sync (card)*/',
' JSON_OBJECT(',
'  ''itemID'' VALUE ''gaugechart'',',
'  ''itemType'' VALUE ''chart'',',
'  ''titleBackColor'' VALUE ''hsl('' || MOD(ROUND(DBMS_RANDOM.VALUE(20,300)),350) || '', 85%, 95%)'',',
'  ''title'' VALUE ''Gauge Chart'',',
'  /* icon of the title */',
'  ''titleIcon'' VALUE ''fa-dial-gauge-chart'',',
'  ''colSpan'' VALUE 2,',
'  ''height'' VALUE 190,',
'  ''itemConfig'' VALUE JSON_OBJECT(',
'   ''legendShow'' VALUE 0,',
'   ''legendPosition'' VALUE ''bottom'',',
'   ''paddingBottom'' VALUE 5,',
'   ''paddingTop'' VALUE 5,',
'   ''xShow'' VALUE 0',
'   RETURNING BLOB),',
'  ''itemData'' VALUE (SELECT JSON_ARRAYAGG(JSON_OBJECT(',
'   --ID that references the series [alphanum]',
'   ''seriesID'' VALUE ''Series '' || SERIES_ID,',
'   --ID that references the group [alphanum]',
'   ''groupID'' VALUE ''Series '' || SERIES_ID,',
'   --label of the series [string]',
'   ''label'' VALUE ''Series '' || SERIES_ID,',
'   --set if series is y or y2 axis',
'   ''yAxis'' VALUE ''y'',',
'   --type of the chart (bar, line, area, area-spline, bubble, donut, gauge, pie, radar, scatter, spline, step, area-step)',
'   ''type'' VALUE ''gauge'',',
'   --link when point of series is clicked',
'   ''link'' VALUE ''https://linktr.ee/ronny.weiss'',',
'    --color of series e.g #ff0000',
'   ''color'' VALUE NULL,',
'   --data for x axis',
'   ''x'' VALUE X,',
'   --data for y axis [num]',
'   ''y'' VALUE Y * SERIES_ID RETURNING BLOB) RETURNING BLOB)',
'   FROM ( SELECT ''Val '' || ROWNUM AS X, ROUND(DBMS_RANDOM.VALUE(23,25)) AS Y FROM DUAL )',
'   JOIN ( SELECT ROWNUM AS SERIES_ID FROM DUAL CONNECT BY ROWNUM <= 3 ) SERIES',
'   ON 1 = 1)',
'  RETURNING BLOB ) AS JSON_BLOB FROM DUAL'))
,p_plug_source_type=>'PLUGIN_APEX.BI.DASHBOARD.D3'
,p_plug_query_options=>'DERIVED_REPORT_COLUMNS'
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "colSpan": 12,',
'  "isSortable": false,',
'  "height": 400,',
'  "refresh": 0,',
'  "backColor": null,',
'  "color": null,',
'  "optionsLink": {',
'    "backColor": null,',
'    "color": null,',
'    "icon": "fa-link"',
'  },',
'  "title": {',
'    "backColor": null,',
'    "color": null,',
'    "icon": null,',
'    "iconColor": null',
'  }',
'}'))
,p_attribute_02=>'A'
,p_attribute_03=>wwv_flow_string.join(wwv_flow_t_varchar2(
'DECLARE',
'  VR_PK   VARCHAR2(200) := :PK;',
'  VR_BLOB  BLOB;',
'BEGIN',
'DBMS_SESSION.sleep(0.3);',
'SELECT',
'  JSON_OBJECT ( ',
'  /*id of the chart only needed when using async loading method*/',
'  ''itemID'' VALUE ROWNUM,',
'  ''itemType'' VALUE ''chart'',',
'  --configuration for chart or map and also usable in sync sql so each setting of config can be set in sql',
'  ''itemConfig'' VALUE JSON_OBJECT(',
'   --Add x grid lines [sqlbool (1,0)]',
'   ''gridX'' VALUE 0,',
'   --Add y grid lines [sqlbool (1,0)]',
'   ''gridY'' VALUE 0,',
'   --Bottom padding (height) of the x axis [num]',
'   ''heightXAxis'' VALUE null,',
'   --Add legend to chart [sqlbool (1,0)]',
'   ''legendShow'' VALUE 1,',
'   --Change the position of legend. avail values are: bottom, right and inset are supported',
'   ''legendPosition'' VALUE ''bottom'',',
'   --Padding on the bottom of chart [num]',
'   ''paddingBottom'' VALUE 50,',
'   --Padding on the left of chart [num]',
'   ''paddingLeft'' VALUE 40,',
'   --Padding on the right of chart [num]',
'   ''paddingRight'' VALUE 10,',
'   --Padding on the top of chart [num]',
'   ''paddingTop'' VALUE null,',
'   --Rotate y and x axis [sqlbool (1,0)]',
'   ''rotateAxis'' VALUE 0,',
'   --Show or hide labels on each data points [sqlbool (1,0)]',
'   ''showDataLabels'' VALUE 0,',
'   --Whether to show each point in line [sqlbool (1,0)]',
'   ''showDataPoints'' VALUE 1,',
'   --Cut tick text after num of characters [num]',
'   ''tickCutAfter'' VALUE 30,',
'   --Set maximum num of tick texts on a axis [num]',
'   ''tickMaxnum'' VALUE 15,',
'   --Show or hide tooltip [sqlbool (1,0)]',
'   ''tooltipShow'' VALUE 1,',
'   --Set if tooltip is grouped or not for the data points [sqlbool (1,0)]',
'   ''tooltipGrouped'' VALUE 1,',
'   -- Set additional subtext to tt',
'   ''tooltipSubText'' VALUE ''<b>Here you can add a sub text</b>'',',
'   --Label of the x axis',
'   ''xLabel'' VALUE ''X Axis'',',
'   --Set type of x axis. avail types are indexed own index is generated, category x values are taken from data set, timeseries dates are taken from data set x.timeFormat has to be set',
'   ''xType'' VALUE ''category'',',
'   --Label of the y axis',
'   ''yLabel'' VALUE ''Y Axis'',',
'   --Set max range the y axis [num]',
'   ''yMax'' VALUE NULL,',
'   --Set min range the y axis [num]',
'   ''yMin'' VALUE NULL,',
'   --Label of the y2 axis',
'   ''y2Label'' VALUE ''Y2 Axis'',',
'   --Set max range the y2 axis [num]',
'   ''y2Max'' VALUE NULL,',
'   --Set min range the y2 axis [num]',
'   ''y2Min'' VALUE NULL,',
'   --Enable or disable zoom [sqlbool (1,0)]',
'   ''zoomEnabled'' VALUE 1 RETURNING BLOB),',
'  ''itemData'' VALUE (SELECT JSON_ARRAYAGG(JSON_OBJECT(',
'   --ID that references the series [alphanum]',
'   ''seriesID'' VALUE ''Series '' || SERIES_ID,',
'   --ID that references the group [alphanum]',
'   ''groupID'' VALUE 1,',
'   --label of the series [string]',
'   ''label'' VALUE ''Series '' || SERIES_ID,',
'   --set if series is y or y2 axis',
'   ''yAxis'' VALUE ''y'',',
'   --type of the chart (bar, line, area, area-spline, bubble, donut, gauge, pie, radar, scatter, spline, step, area-step)',
'   ''type'' VALUE CASE ',
'      WHEN TO_NUMBER(TO_CHAR(SYSDATE, ''SS'')) <= 30 THEN ''area-spline''',
'      ELSE ''bar'' END,',
'   --link when point of series is clicked',
'   ''link'' VALUE ''https://linktr.ee/ronny.weiss'',',
'    --color of series e.g #ff0000',
'   ''color'' VALUE NULL,',
'   --data for x axis',
'   ''x'' VALUE X,',
'   --data for y axis [num]',
'   ''y'' VALUE Y * SERIES_ID RETURNING BLOB) RETURNING BLOB)',
'   FROM ( SELECT ''Val '' || ROWNUM AS X, ROUND(DBMS_RANDOM.VALUE(1,100)) AS Y FROM DUAL CONNECT BY ROWNUM <= 30 )',
'   JOIN ( SELECT ROWNUM AS SERIES_ID FROM DUAL CONNECT BY ROWNUM <= 4 ) SERIES',
'   ON 1 = 1)',
'   RETURNING BLOB ) INTO VR_BLOB',
' FROM DUAL WHERE VR_PK IS NOT NULL;',
'/* Please ignore PLS-00382: expression is of wrong type because binding of :BLOB is not supported by current APEX PL/SQL Validator */',
'  :RESULT := VR_BLOB;',
'',
'END;'))
,p_attribute_04=>'note'
,p_attribute_05=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "gauge": {',
'    "min": 0,',
'    "max": 100,',
'    "type": "multi",',
'    "fullCircle": false',
'  },',
'  "grid": {',
'    "x": true,',
'    "y": true',
'  },',
'  "shadows": true,',
'  "legend": {',
'    "position": "bottom",',
'    "show": true',
'  },',
'  "padding": {',
'    "bottom": null,',
'    "left": null,',
'    "right": null,',
'    "top": null',
'  },',
'  "rotateAxis": false,',
'  "showDataLabels": true,',
'  "showDataPoints": true,',
'  "tooltip": {',
'    "grouped": true,',
'    "show": true,',
'    "subText": null',
'  },',
'  "transitionDuration": 200,',
'  "x": {',
'    "axisHeight": 10,',
'    "label": "x Axis",',
'    "timeFormat": "%Y-%m-%dT%H:%M:%S",',
'    "type": "category",',
'    "tick": {',
'      "cutAfter": 30,',
'      "maxNumber": 25,',
'      "multiline": false,',
'      "rotation": 60,',
'      "timeFormat": "%y-%m-%d %H:%M"',
'    }',
'  },',
'  "y": {',
'    "label": "y Axis 1",',
'    "max": null,',
'    "min": null,',
'    "unit": null,',
'    "tick": {',
'      "maxNumber": null',
'    }',
'  },',
'  "y2": {',
'    "label": "y Axis 2",',
'    "max": null,',
'    "min": null,',
'    "unit": null,',
'    "tick": {',
'      "maxNumber": null',
'    }',
'  },',
'  "zoom": {',
'    "enabled": true,',
'    "type": "drag",',
'    "rescale": false',
'  }',
'}'))
,p_attribute_06=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "ALLOWED_ATTR": [',
'    "accesskey",',
'    "align",',
'    "alt",',
'    "always",',
'    "autocomplete",',
'    "autoplay",',
'    "border",',
'    "cellpadding",',
'    "cellspacing",',
'    "charset",',
'    "class",',
'    "colspan",',
'    "dir",',
'    "height",',
'    "href",',
'    "id",',
'    "lang",',
'    "name",',
'    "rel",',
'    "required",',
'    "rowspan",',
'    "src",',
'    "style",',
'    "summary",',
'    "tabindex",',
'    "target",',
'    "title",',
'    "type",',
'    "value",',
'    "width"',
'  ],',
'  "ALLOWED_TAGS": [',
'    "a",',
'    "address",',
'    "b",',
'    "blockquote",',
'    "br",',
'    "caption",',
'    "code",',
'    "dd",',
'    "div",',
'    "dl",',
'    "dt",',
'    "em",',
'    "figcaption",',
'    "figure",',
'    "h1",',
'    "h2",',
'    "h3",',
'    "h4",',
'    "h5",',
'    "h6",',
'    "hr",',
'    "i",',
'    "img",',
'    "label",',
'    "li",',
'    "nl",',
'    "ol",',
'    "p",',
'    "pre",',
'    "s",',
'    "span",',
'    "strike",',
'    "strong",',
'    "sub",',
'    "sup",',
'    "table",',
'    "tbody",',
'    "td",',
'    "th",',
'    "thead",',
'    "tr",',
'    "u",',
'    "ul"',
'  ]',
'}'))
,p_attribute_07=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'    l_file_name   varchar2(200);',
'    l_mime_type   varchar2(200);',
'    l_binary_file blob;',
'    c_pk          constant varchar2(4000) := :PK;',
'    c_item_id     constant varchar2(4000) := :ITEM_ID;',
'    c_col_name    varchar2(200) := coalesce(:P1_COL_NAME, ''IMG_COLLECTION'');',
'begin',
'    select',
'        c001,',
'        c002,',
'        blob001',
'    into',
'        l_file_name,',
'        l_mime_type,',
'        l_binary_file',
'    from',
'        apex_collections',
'    where',
'            collection_name = c_col_name',
'        and c001   = c_pk',
'        and rownum = 1;',
'',
'    :file_name   := l_file_name;',
'    :mime_type   := l_mime_type;',
'     -- Please ignore PLS-00382: expression is of wrong type',
'     -- because binding of :BLOB is not supported by current',
'     -- APEX PL/SQL Validator ',
'    :binary_file := l_binary_file;',
'    -- optional - set the maximum amount of time specified in the number of seconds that the downloaded file is cached by client browsers',
'    :cache_time  := 21600;',
'exception',
'    when others then',
'        apex_debug.error(sqlerrm);',
'        apex_debug.error(dbms_utility.format_error_stack);',
'end;'))
,p_attribute_08=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "circles": {',
'    "color": null,',
'    "radius": 5,',
'    "opacity": 0.9,',
'    "opacityHover": 0.65,',
'    "shadows": false',
'  },',
'  "map": {',
'    "stroke": null,',
'    "strokeWidth": null,',
'    "color": null,',
'    "centerLongitude": 0,',
'    "centerLatitude": 0,',
'    "initialZoom": 1,',
'    "zoomEnabled": true,',
'    "shadows": true',
'  },',
'  "tour": {',
'    "enabled": true,',
'    "direction": "right",',
'    "speed": 7,',
'    "start": -30,',
'    "shadowEffect": true',
'  }',
'}'))
,p_attribute_09=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'   "header":{',
'      "background":null,',
'      "textAlign":"left",',
'      "color":null,',
'      "border": null',
'   },',
'   "cells":{',
'      "background": null,',
'      "textAlign":"left",',
'      "color":null,',
'      "border": null',
'   },',
'   "evenRow":{',
'      "background":null,',
'      "textAlign":"left",',
'      "color":null,',
'      "borderBottom": null',
'   },',
'   "oddRow":{',
'      "background":null,',
'      "textAlign":"left",',
'      "color":null,',
'      "borderBottom": null',
'   }',
'}'))
,p_attribute_10=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "label": {',
'   "labelColor": null,',
'   "labelColor2": null',
'  },',
'  "shadows": true,',
'  "hour": {',
'   "labelColor": null,',
'   "tickColor": null',
'  },',
'  "second": {',
'   "label": false,',
'   "labelColor": null,',
'   "tickColor": null',
'  },',
'  "hands": {',
'   "color": null,',
'   "coverFillColor": null,',
'   "coverStrokeColor": null,',
'   "coverSize": 2',
'  },',
'  "circle": {',
'   "color": null,',
'   "width": 3,',
'   "fillColor": null',
'  }',
'}'))
,p_attribute_12=>wwv_flow_string.join(wwv_flow_t_varchar2(
'{',
'  "eventLimitPerDay": 2,',
'  "viewType": "dayGridMonth",',
'  "displayTime": false,',
'  "hours12": false,',
'  "scrollTime": 0,',
'  "timeGridStartTime": "06:00:00"',
'}'))
,p_attribute_13=>'Error occured! Please check browser console for more information.'
,p_attribute_14=>wwv_flow_string.join(wwv_flow_t_varchar2(
'DECLARE',
'    VR_ITEM_ID    VARCHAR2(4000) := :ITEM_ID;',
'    VR_CLOB       CLOB := :CLOB;',
'    /* You need to use V(''P1_COL_NAME'') because :P1_COL_NAME is not supported here */',
'    VR_COL_NAME   VARCHAR2(200) := NVL(',
'        V(''P1_COL_NAME''),',
'        ''DASHBOARD_NOTE_COLLECTION''',
'    );',
'BEGIN',
'    APEX_COLLECTION.CREATE_OR_TRUNCATE_COLLECTION(P_COLLECTION_NAME => VR_COL_NAME);',
'    APEX_COLLECTION.ADD_MEMBER(',
'        P_COLLECTION_NAME   => VR_COL_NAME,',
'        P_C001              => VR_ITEM_ID,',
'        P_CLOB001           => VR_CLOB',
'    );',
'',
'EXCEPTION',
'    WHEN OTHERS THEN',
'        APEX_DEBUG.ERROR(SQLERRM);',
'        APEX_DEBUG.ERROR(DBMS_UTILITY.FORMAT_ERROR_STACK);',
'END;'))
);
wwv_flow_api.create_report_region(
 p_id=>wwv_flow_api.id(78599821843613342901)
,p_name=>'What''s possible?'
,p_template=>wwv_flow_api.id(64169211535556891869)
,p_display_sequence=>10
,p_icon_css_classes=>'fa-calendar-wrench'
,p_region_template_options=>'#DEFAULT#:t-Region--noPadding:is-expanded:t-Region--scrollBody'
,p_component_template_options=>'t-MediaList--showIcons:t-MediaList--stack'
,p_display_point=>'REGION_POSITION_02'
,p_source_type=>'NATIVE_SQL_REPORT'
,p_query_type=>'SQL'
,p_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'SELECT',
'    1 AS ORDER_BY,',
'    ''Responsive vs. Masonry'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''responsivevsmasonry''',
'    ) AS LINK,',
'    ''fa fa-th'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Maps'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''map''',
'    ) AS LINK,',
'    ''fa fa-globe'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Badge Cards'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''badge''',
'    ) AS LINK,',
'    ''fa fa-badge-list'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Charts'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''chart''',
'    ) AS LINK,',
'    ''fa fa-combo-chart'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Lists (Grouped Lists)'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''list''',
'    ) AS LINK,',
'    ''fa fa-list'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Analogue Clock'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''clock''',
'    ) AS LINK,',
'    ''fa fa-clock-o'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Calendar'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''calendar''',
'    ) AS LINK,',
'    ''fa fa-calendar'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Cards'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''card''',
'    ) AS LINK,',
'    ''fa fa-id-card-o'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''HTML'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''html''',
'    ) AS LINK,',
'    ''fa fa-code'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''APEX Components as iFrame'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''apexcomponents''',
'    ) AS LINK,',
'    ''fa fa-apex'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Tables'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''table''',
'    ) AS LINK,',
'    ''fa fa-table'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Sortable with Drag''''n''''Drop'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''sortable''',
'    ) AS LINK,',
'    ''fa fa-random'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Security'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''security''',
'    ) AS LINK,',
'    ''fa fa-lock-check'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Short Note Editor'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''shortnote''',
'    ) AS LINK,',
'    ''fa fa-sticky-note-o'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Calendar Heatmap'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''calendarheatmap''',
'    ) AS LINK,',
'    ''fa fa-th'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Unleash RTE Support'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''unleashrtesupport''',
'    ) AS LINK,',
'    ''fa fa-indent'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL',
'UNION ALL',
'SELECT',
'    1 AS ORDER_BY,',
'    ''Items options'' AS LIST_TITLE,',
'    APEX_PAGE.GET_URL(',
'        P_PAGE     => 1020,',
'        P_ITEMS    => ''P1020_TYPE'',',
'        P_VALUES   => ''itemsoptions''',
'    ) AS LINK,',
'    ''fa fa-gear'' AS ICON_COLOR_CLASS',
'FROM',
'    DUAL'))
,p_ajax_enabled=>'Y'
,p_lazy_loading=>false
,p_query_row_template=>wwv_flow_api.id(64169254268342891901)
,p_query_num_rows=>100
,p_query_options=>'DERIVED_REPORT_COLUMNS'
,p_query_show_nulls_as=>'-'
,p_csv_output=>'N'
,p_prn_output=>'N'
,p_sort_null=>'L'
,p_plug_query_strip_html=>'N'
);
wwv_flow_api.create_report_columns(
 p_id=>wwv_flow_api.id(25295124553939021948)
,p_query_column_id=>1
,p_column_alias=>'ORDER_BY'
,p_column_display_sequence=>4
,p_column_heading=>'Order By'
,p_use_as_row_header=>'N'
,p_derived_column=>'N'
,p_include_in_export=>'Y'
);
wwv_flow_api.create_report_columns(
 p_id=>wwv_flow_api.id(25295124931188021950)
,p_query_column_id=>2
,p_column_alias=>'LIST_TITLE'
,p_column_display_sequence=>1
,p_column_heading=>'List Title'
,p_use_as_row_header=>'N'
,p_derived_column=>'N'
,p_include_in_export=>'Y'
);
wwv_flow_api.create_report_columns(
 p_id=>wwv_flow_api.id(25295125304640021951)
,p_query_column_id=>3
,p_column_alias=>'LINK'
,p_column_display_sequence=>2
,p_column_heading=>'Link'
,p_use_as_row_header=>'N'
,p_display_as=>'WITHOUT_MODIFICATION'
,p_derived_column=>'N'
,p_include_in_export=>'Y'
);
wwv_flow_api.create_report_columns(
 p_id=>wwv_flow_api.id(25295125782421021952)
,p_query_column_id=>4
,p_column_alias=>'ICON_COLOR_CLASS'
,p_column_display_sequence=>3
,p_column_heading=>'Icon Color Class'
,p_use_as_row_header=>'N'
,p_derived_column=>'N'
,p_include_in_export=>'Y'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(25295123463064021946)
,p_button_sequence=>10
,p_button_plug_id=>wwv_flow_api.id(46913722488269101672)
,p_button_name=>'Enable_Sortable'
,p_button_action=>'DEFINED_BY_DA'
,p_button_template_options=>'#DEFAULT#:t-Button--noUI:t-Button--iconRight:t-Button--gapRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Enable Drag''n''Drop Items'
,p_button_position=>'EDIT'
,p_warn_on_unsaved_changes=>null
,p_icon_css_classes=>'fa-random fam-stop fam-is-success'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(25295123794816021947)
,p_button_sequence=>20
,p_button_plug_id=>wwv_flow_api.id(46913722488269101672)
,p_button_name=>'Disable_Sortable'
,p_button_action=>'DEFINED_BY_DA'
,p_button_template_options=>'#DEFAULT#:t-Button--noUI:t-Button--iconRight:t-Button--gapRight'
,p_button_template_id=>wwv_flow_api.id(64169290771948891930)
,p_button_image_alt=>'Disable Drag''n''Drop Items'
,p_button_position=>'EDIT'
,p_warn_on_unsaved_changes=>null
,p_icon_css_classes=>'fa-random fam-stop fam-is-danger'
);
wwv_flow_api.component_end;
end;
/
begin
wwv_flow_api.component_begin (
 p_version_yyyy_mm_dd=>'2021.10.15'
,p_release=>'21.2.5'
,p_default_workspace_id=>100000
,p_default_application_id=>55310
,p_default_id_offset=>22598797485307386842
,p_default_owner=>'RONNY'
);
wwv_flow_api.create_page_button(
 p_id=>wwv_flow_api.id(25295123055009021946)
,p_button_sequence=>30
,p_button_plug_id=>wwv_flow_api.id(46913722488269101672)
,p_button_name=>'Refresh'
,p_button_action=>'DEFINED_BY_DA'
,p_button_template_options=>'#DEFAULT#:t-Button--noUI:t-Button--gapRight'
,p_button_template_id=>wwv_flow_api.id(64169289910958891930)
,p_button_image_alt=>'Refresh'
,p_button_position=>'EDIT'
,p_warn_on_unsaved_changes=>null
,p_icon_css_classes=>'fa-refresh'
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(25295131547803021961)
,p_name=>'Refresh Dashboard'
,p_event_sequence=>10
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(25295123055009021946)
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295131988768021961)
,p_event_id=>wwv_flow_api.id(25295131547803021961)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_REFRESH'
,p_affected_elements_type=>'REGION'
,p_affected_region_id=>wwv_flow_api.id(46913722488269101672)
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(25295130632318021960)
,p_name=>'Event when dashboard is sorted'
,p_event_sequence=>20
,p_triggering_element_type=>'REGION'
,p_triggering_region_id=>wwv_flow_api.id(46913722488269101672)
,p_bind_type=>'bind'
,p_bind_event_type=>'PLUGIN_APEX.BI.DASHBOARD.D3|REGION TYPE|sortorder'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295131113247021961)
,p_event_id=>wwv_flow_api.id(25295130632318021960)
,p_event_result=>'TRUE'
,p_action_sequence=>30
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_JAVASCRIPT_CODE'
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'console.log(this.data);',
'apex.message.hidePageSuccess();',
'apex.message.showPageSuccess("Now you can add logic to store new item sort order.");',
'setTimeout(function() {',
'  apex.message.hidePageSuccess();',
'}, 5000);',
''))
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(25295126796943021954)
,p_name=>'Disable Sortable'
,p_event_sequence=>30
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(25295123794816021947)
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295127849203021957)
,p_event_id=>wwv_flow_api.id(25295126796943021954)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_JAVASCRIPT_CODE'
,p_affected_elements_type=>'REGION'
,p_affected_region_id=>wwv_flow_api.id(46913722488269101672)
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'const id = this.affectedElements[0].id;',
'',
'apex.region(id).disableSort();'))
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295127286254021957)
,p_event_id=>wwv_flow_api.id(25295126796943021954)
,p_event_result=>'TRUE'
,p_action_sequence=>20
,p_execute_on_page_init=>'Y'
,p_action=>'NATIVE_HIDE'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(25295123794816021947)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295128302243021958)
,p_event_id=>wwv_flow_api.id(25295126796943021954)
,p_event_result=>'TRUE'
,p_action_sequence=>30
,p_execute_on_page_init=>'Y'
,p_action=>'NATIVE_SHOW'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(25295123463064021946)
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(25295128724566021958)
,p_name=>'Enable Sortable'
,p_event_sequence=>40
,p_triggering_element_type=>'BUTTON'
,p_triggering_button_id=>wwv_flow_api.id(25295123463064021946)
,p_bind_type=>'bind'
,p_bind_event_type=>'click'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295130232333021960)
,p_event_id=>wwv_flow_api.id(25295128724566021958)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_JAVASCRIPT_CODE'
,p_affected_elements_type=>'REGION'
,p_affected_region_id=>wwv_flow_api.id(46913722488269101672)
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'const id = this.affectedElements[0].id;',
'',
'apex.region(id).enableSort();'))
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295129772913021959)
,p_event_id=>wwv_flow_api.id(25295128724566021958)
,p_event_result=>'TRUE'
,p_action_sequence=>20
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_HIDE'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(25295123463064021946)
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295129218476021959)
,p_event_id=>wwv_flow_api.id(25295128724566021958)
,p_event_result=>'TRUE'
,p_action_sequence=>30
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_SHOW'
,p_affected_elements_type=>'BUTTON'
,p_affected_button_id=>wwv_flow_api.id(25295123794816021947)
);
wwv_flow_api.create_page_da_event(
 p_id=>wwv_flow_api.id(25295132408770021962)
,p_name=>'Show Messages when Notes are stored'
,p_event_sequence=>50
,p_triggering_element_type=>'REGION'
,p_triggering_region_id=>wwv_flow_api.id(46913722488269101672)
,p_bind_type=>'bind'
,p_bind_event_type=>'PLUGIN_APEX.BI.DASHBOARD.D3|REGION TYPE|shortnotesaved'
);
wwv_flow_api.create_page_da_action(
 p_id=>wwv_flow_api.id(25295132955457021962)
,p_event_id=>wwv_flow_api.id(25295132408770021962)
,p_event_result=>'TRUE'
,p_action_sequence=>10
,p_execute_on_page_init=>'N'
,p_action=>'NATIVE_JAVASCRIPT_CODE'
,p_attribute_01=>wwv_flow_string.join(wwv_flow_t_varchar2(
'apex.message.hidePageSuccess();',
'apex.message.showPageSuccess("Your notes were saved successfully.");',
'setTimeout(function() {',
'  apex.message.hidePageSuccess();',
'}, 5000);',
''))
);
wwv_flow_api.component_end;
end;
/
