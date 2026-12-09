const area=(label,key,value='',placeholder='')=>`<label class="field">${label}<textarea data-field="${key}" placeholder="${placeholder}">${escape(value)}</textarea></label>`;
