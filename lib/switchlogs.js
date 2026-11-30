import fs from "node:fs"
import { export_data } from "./tool.js"
export const switch_logs = async (SWITCH_LOGS_PATH) => {
    const switch_logs_path = await fs.readFileSync(SWITCH_LOGS_PATH, "utf-8")
    const configuration = JSON.parse(switch_logs_path)[0]
    console.log(configuration)

    const logs = await get_switch_logs(configuration.ip, configuration.key, configuration.port)
    const formatted_logs = await format_logs(logs)
    const email_template = await format_email_template(formatted_logs)
    return email_template
}


const get_switch_logs = async (ip, key, port) => {
    var myHeaders = new Headers();
    myHeaders.append("X-API-Key", key);

    var requestOptions = {
        method: 'POST',
        headers: myHeaders,
        redirect: 'follow'
    };

    const result = await fetch(`http://${ip}:${port}/run`, requestOptions)
    if (result.ok) {
        const data = await result.json()
      const exported_data= await export_data(data.switches,"switch_logs")
        return data
    } else {
        return false;
    }

}


const format_logs = async (logs) => {

    const switches_log = logs.switches
    const data_mdf = []
    const data_datacenter = []
    for (const logs of switches_log) {
        let list = ``
        for (const log_text of logs.logs) {

            list = list + `<ol style="margin:0;padding:0;border:1px black solid;">${log_text}</ol>`
        }

        if(logs.group=="MDF"){
            data_mdf.push({
            "device": logs.device,
            "log_text": `<ul style="text-align:left;margin:0;padding:0;">${list}</ul>`
        })
        }else{
            data_datacenter.push({
            "device": logs.device,
            "log_text": `<ul style="text-align:left;margin:0;padding:0;">${list}</ul>`
        })
        }

    }
  
    return {
        "mdf":data_mdf,
        "data_center":data_datacenter
    }
}

const format_email_template = async (formatted_logs) => {

    let template_mdf = ""

    for (const logs of formatted_logs.mdf) {
        template_mdf = template_mdf + `
        </br>
    <table border=1 >
    <thead>
    <tr>
    <td colspan="1"> ${logs.device} </td>
    </tr>
    </thead>
    <tbody>
    <tr >
    <td>${logs.log_text}</td>
    </tr>
      </tbody>  
  </table>
  </br>
    `

    }


let template_datacenter = ""

    for (const logs of formatted_logs.data_center) {
        template_datacenter = template_datacenter + `
        </br>
    <table border=1 >
    <thead>
    <tr>
    <td colspan="1"> ${logs.device} </td>
    </tr>
    </thead>
    <tbody>
    <tr >
    <td>${logs.log_text}</td>
    </tr>
      </tbody>  
  </table>
  </br>
    `

    }


    return `
    </br>
    <h4>Switch Logs</h4>
  </br>
    <h4>Data Center Switches</h4>
  ${template_datacenter}
</br>
<h4>MDF Switches</h4>
<br>
  ${template_mdf}
  </br>`


}


