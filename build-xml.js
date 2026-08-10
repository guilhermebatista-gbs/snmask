/* Generates an importable ServiceNow UI Script record (sys_ui_script). */
var fs = require('fs');

var src = fs.readFileSync(__dirname + '/snmask.min.js', 'utf8');
var SYS_ID = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';
var NOW = '2026-07-30 00:00:00';

function xml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

var out =
'<?xml version="1.0" encoding="UTF-8"?>\n' +
'<unload unload_date="' + NOW + '">\n' +
'<sys_ui_script action="INSERT_OR_UPDATE">\n' +
'<active>true</active>\n' +
'<description>SNMask - zero-dependency input masking for Service Portal, Employee Center and the classic UI. Loaded on demand from a Catalog Client Script via /snmask.jsdbx - no Service Portal theme change and no CDN required.</description>\n' +
'<global>true</global>\n' +
'<name>snmask</name>\n' +
'<script><![CDATA[' + src + ']]></script>\n' +
'<script_name>snmask</script_name>\n' +
'<sys_class_name>sys_ui_script</sys_class_name>\n' +
'<sys_created_by>admin</sys_created_by>\n' +
'<sys_created_on>' + NOW + '</sys_created_on>\n' +
'<sys_id>' + SYS_ID + '</sys_id>\n' +
'<sys_mod_count>0</sys_mod_count>\n' +
'<sys_name>snmask</sys_name>\n' +
'<sys_package display_value="Global" source="global">global</sys_package>\n' +
'<sys_policy/>\n' +
'<sys_scope display_value="Global">global</sys_scope>\n' +
'<sys_update_name>sys_ui_script_' + SYS_ID + '</sys_update_name>\n' +
'<sys_updated_by>admin</sys_updated_by>\n' +
'<sys_updated_on>' + NOW + '</sys_updated_on>\n' +
'<ui_type>10</ui_type>\n' +
'<use_scoped_format>false</use_scoped_format>\n' +
'</sys_ui_script>\n' +
'</unload>\n';

fs.writeFileSync(__dirname + '/servicenow/sys_ui_script_snmask.xml', out);
console.log('wrote sys_ui_script_snmask.xml (' + out.length + ' bytes, script ' + src.length + ' bytes)');
if (src.indexOf(']]>') > -1) { throw new Error('CDATA conflict in source'); }
