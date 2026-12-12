import {
  activate,
  importedDraft,
  connectionMessage,
  currentTarget,
  fetchProject,
  putProject,
  remoteRevision,
  serverOrigin,
} from './connection';
import type { ProjectConfig } from './project';
import {saveLocalProject} from './localProject';
import {saveAsset} from '../editor/saveAsset';
import {storedProject} from '../editor/projectFormat';
import type {AssetRef} from '../timeline/contentBrowser';
export function serverPanel(
  snapshot: () => ProjectConfig,
  report: (s: string, error?: boolean) => void,
  download: (data: ProjectConfig) => void,
  committed: (data: ProjectConfig,current?:AssetRef) => void,
) {
  const dialog = document.createElement('dialog');
  dialog.className = 'project-server';
  dialog.setAttribute('aria-labelledby', 'serverTitle');
  dialog.innerHTML = `<form method="dialog"><header><h2 id="serverTitle">项目服务器</h2><button aria-label="关闭">关闭</button></header></form>
 <label>服务器地址<input id="serverAddress" type="url" spellcheck="false"></label>
 <label>访问密钥<input id="serverToken" type="password" autocomplete="off" placeholder="需要认证时填写"></label>
 <p id="serverInfo" role="status"></p><footer><button id="serverBackup">导出整套草稿</button><button id="serverLoad">连接并加载</button><button id="serverSave" class="primary">保存整套配置</button></footer>`;
  document.body.append(dialog);
  const field = (id: string) => dialog.querySelector<HTMLInputElement>('#' + id)!;
  const info = field('serverInfo'),
    address = field('serverAddress'),
    token = field('serverToken');
  let pending = false;
  let clean = importedDraft ? '' : JSON.stringify(snapshot());
  function show(message: string, err = false) {
    info.textContent = message;
    info.classList.toggle('error', err);
    report(message, err);
  }
  function controls() {
    for (const id of ['serverSave', 'serverLoad'])
      field(id).disabled =
        pending ||
        (id === 'serverSave' &&
          (!remoteRevision ||
            address.value !== currentTarget().origin ||
            token.value !== currentTarget().token));
  }
  async function save(current?:AssetRef) {
    if (pending) throw Error('正在处理服务器请求');
    pending = true;
    controls();
    try {
      if(current&&!clean)throw Error('导入的项目需要先全部保存');
      const data = structuredClone(current?saveAsset(JSON.parse(clean),snapshot(),current):snapshot());
      show(current?'正在保存 '+current.id:'正在保存整套配置…');
      const wire=storedProject(data);
      if(remoteRevision)await putProject(wire);else await saveLocalProject(wire);
      clean = JSON.stringify(data);
      committed(data,current);
      document.dispatchEvent(new Event('dr-project-saved'));
      show((current?.id??'整套配置')+' 已保存到 '+(remoteRevision?currentTarget().origin:'本地项目'));
      return true;
    } catch (e) {
      show((e as Error).message, true);
      throw e;
    } finally {
      pending = false;
      controls();
    }
  }
  document.getElementById('projectServer')!.onclick = () => {
    address.value = currentTarget().origin;
    token.value = currentTarget().token;
    const config = snapshot();
    info.textContent =
      (remoteRevision ? '已连接 ' + currentTarget().origin : '尚未连接') +
      ` · ${config.axes.length} 条基础技能轴，${config.objects.length} 个自定义或修改过的对象`;
    controls();
    dialog.showModal();
  };
  address.oninput = token.oninput = controls;
  field('serverSave').onclick = () => void save().catch(() => {});
  field('serverBackup').onclick = () => download(storedProject(snapshot()));
  field('serverLoad').onclick = async () => {
    if (pending) return;
    pending = true;
    controls();
    try {
      const t = { origin: serverOrigin(address.value), token: token.value };
      show('正在读取服务器配置…');
      const data = await fetchProject(t);
      if (
        JSON.stringify(snapshot()) !== clean &&
        !window.confirm('加载服务器版本会替换当前未保存的修改。继续加载？')
      ) {
        show('已保留当前草稿');
        return;
      }
      await activate(t, data);
    } catch (e) {
      show((e as Error).message, true);
    } finally {
      pending = false;
      controls();
    }
  };
  if (connectionMessage) report(connectionMessage, !remoteRevision);
  return save;
}
