const field=(label,key,value='',type='text',placeholder='')=>`<label class="field">${label}<input type="${type}" data-field="${key}" value="${escape(value)}" placeholder="${placeholder}"></label>`;
