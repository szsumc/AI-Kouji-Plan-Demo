function zipCrc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function workbookZip(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let localSize = 0;
  let centralSize = 0;

  // XLSX packages can store their XML files in ZIP entries without compression.
  for (const [path, xml] of files) {
    const name = encoder.encode(path);
    const data = encoder.encode(xml);
    const crc = zipCrc32(data);

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0,0x04034b50,true);
    local.setUint16(4,20,true);
    local.setUint16(12,0x21,true);
    local.setUint32(14,crc,true);
    local.setUint32(18,data.length,true);
    local.setUint32(22,data.length,true);
    local.setUint16(26,name.length,true);
    localParts.push(local.buffer,name,data);

    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0,0x02014b50,true);
    central.setUint16(4,20,true);
    central.setUint16(6,20,true);
    central.setUint16(14,0x21,true);
    central.setUint32(16,crc,true);
    central.setUint32(20,data.length,true);
    central.setUint32(24,data.length,true);
    central.setUint16(28,name.length,true);
    central.setUint32(42,localSize,true);
    centralParts.push(central.buffer,name);

    localSize += local.byteLength + name.length + data.length;
    centralSize += central.byteLength + name.length;
  }

  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true);
  end.setUint16(10,files.length,true);
  end.setUint32(12,centralSize,true);
  end.setUint32(16,localSize,true);

  return new Blob([...localParts,...centralParts,end.buffer],{
    type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

function downloadWorkbook(filename, sheets) {
  const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
  const spreadsheet = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const relationships = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  const sheetPaths = sheets.map((_,index)=>'worksheets/sheet'+(index+1)+'.xml');
  const files = [
    ['[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
      '<Default Extension="xml" ContentType="application/xml"/>'+
      '<Override PartName="/xl/workbook.xml" ContentType="'+contentType+'.sheet.main+xml"/>'+
      sheetPaths.map(path=>'<Override PartName="/xl/'+path+'" ContentType="'+contentType+'.worksheet+xml"/>').join('')+'</Types>'],
    ['_rels/.rels','<Relationships xmlns="'+relationships+'">'+
      '<Relationship Id="rId1" Type="'+office+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml','<workbook xmlns="'+spreadsheet+'" xmlns:r="'+office+'"><sheets>'+
      sheets.map(({title},index)=>'<sheet name="'+esc(title)+'" sheetId="'+(index+1)+'" r:id="rId'+(index+1)+'"/>').join('')+
      '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels','<Relationships xmlns="'+relationships+'">'+
      sheetPaths.map((path,index)=>'<Relationship Id="rId'+(index+1)+'" Type="'+office+'/worksheet" Target="'+path+'"/>').join('')+
      '</Relationships>'],
    ...sheets.map(({rows,widths = [32,60,60]},index)=>['xl/'+sheetPaths[index],'<worksheet xmlns="'+spreadsheet+'">'+
      '<cols>'+widths.map((width,column)=>'<col min="'+(column+1)+'" max="'+(column+1)+'" width="'+width+'" customWidth="1"/>').join('')+'</cols>'+
      '<sheetData>'+rows.map(values=>'<row>'+values.map(value=>
        '<c t="inlineStr"><is><t xml:space="preserve">'+esc(value)+'</t></is></c>').join('')+'</row>').join('')+
      '</sheetData></worksheet>'])
  ];
  const url = URL.createObjectURL(workbookZip(files.map(([path,xml])=>[path,declaration+xml])));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
