# 4ware OS

Portfolio de **4ware1**. Laboratorios de ciberseguridad y aprendizajes de cada máquina.

```console
4ware1@portfolio:~$ ls ~/writeups
tryhackme/    13 máquinas
hackthebox/   0 máquinas
```

[`cd tryhackme`](#tryhackme) · [`cd hackthebox`](#hack-the-box) · [Índice de archivos](Machines/README.md)

## TryHackMe

Hacé clic en un nombre de archivo para desplegar la ficha.

<details open>
<summary><code>smol.md</code> · Smol</summary>

**Hallazgo**

Análisis de WordPress y una cadena de acceso entre usuarios.

**Aprendizaje**

Actualizar los plugins de WordPress, revisar su procedencia y limitar los permisos entre cuentas de servicio.

`WordPress` · `Web` · `PrivEsc`

</details>

<details>
<summary><code>creative.md</code> · Creative</summary>

**Hallazgo**

Enumeración web y búsqueda de una ruta hacia SSH y root.

**Aprendizaje**

Limitar las solicitudes que una aplicación puede hacer a servicios internos y aplicar permisos mínimos a las cuentas de servicio.

`Web` · `SSH` · `Enumeración`

</details>

<details>
<summary><code>gamingserver.md</code> · GamingServer</summary>

**Hallazgo**

Enumeración web, acceso por SSH y análisis del camino de escalada.

**Aprendizaje**

Mantener las claves SSH fuera del contenido web y revisar quién puede administrar contenedores o ejecutar tareas privilegiadas.

`Web` · `SSH` · `Enumeración`

</details>

<details>
<summary><code>ide.md</code> · IDE</summary>

**Hallazgo**

FTP y Codiad como puntos de entrada para resolver la máquina.

**Aprendizaje**

Restringir el acceso al entorno de desarrollo, retirar cuentas predeterminadas y proteger la configuración de los servicios.

`FTP` · `Codiad` · `RCE`

</details>

<details>
<summary><code>lazyadmin.md</code> · LazyAdmin</summary>

**Hallazgo**

Enumeración de una aplicación web y escalada de privilegios en Linux.

**Aprendizaje**

Actualizar el CMS, limitar los permisos de carga y evitar que los directorios de respaldos sean accesibles desde la web.

`Web` · `Enumeración` · `PrivEsc`

</details>

<details>
<summary><code>poster.md</code> · Poster</summary>

**Hallazgo**

Reconocimiento de servicios y explotación de PostgreSQL.

**Aprendizaje**

Restringir el acceso de red a PostgreSQL y separar los permisos de los roles de base de datos y del sistema.

`PostgreSQL` · `Enumeración` · `PrivEsc`

</details>

<details>
<summary><code>publisher.md</code> · Publisher</summary>

**Hallazgo**

Explotación de SPIP y escalada mediante SUID y AppArmor.

**Aprendizaje**

Mantener SPIP actualizado y auditar tanto los binarios privilegiados como los permisos de escritura en scripts administrativos.

`SPIP` · `CVE-2023-27372` · `AppArmor`

</details>

<details>
<summary><code>rootme.md</code> · RootMe</summary>

**Hallazgo**

Fuzzing web, carga de archivos y escalada con un binario SUID.

**Aprendizaje**

Validar las cargas de archivos, almacenarlas fuera del directorio ejecutable y revisar los binarios con permisos especiales.

`Fuzzing` · `Upload` · `SUID`

</details>

<details>
<summary><code>source.md</code> · Source</summary>

**Hallazgo**

Análisis de Webmin y explotación de un backdoor conocido.

**Aprendizaje**

Usar versiones de Webmin de fuentes verificadas y limitar el acceso al panel de administración a una red de gestión.

`Webmin` · `RCE` · `CVE-2019-15107`

</details>

<details>
<summary><code>team.md</code> · Team</summary>

**Hallazgo**

Enumeración de subdominios, LFI y acceso a claves SSH.

**Aprendizaje**

Evitar que la aplicación lea archivos arbitrarios, proteger las claves privadas y revisar los permisos de tareas programadas.

`LFI` · `SSH` · `Web`

</details>

<details>
<summary><code>ultratech.md</code> · UltraTech</summary>

**Hallazgo**

Reconocimiento de servicios, explotación web y abuso de Docker.

**Aprendizaje**

Validar entradas de la aplicación y tratar el acceso a Docker como un permiso administrativo.

`Web` · `Docker` · `PrivEsc`

</details>

<details>
<summary><code>vulnnet-v1.md</code> · VulnNet v1</summary>

**Hallazgo**

LFI, ClipBucket y una escalada basada en comodines de tar.

**Aprendizaje**

Separar los respaldos de las credenciales y restringir los archivos que pueden procesar las tareas programadas.

`LFI` · `ClipBucket` · `Cron`

</details>

<details>
<summary><code>watcher.md</code> · Watcher</summary>

**Hallazgo**

LFI, acceso inicial y una cadena de escalada entre usuarios hasta root.

**Aprendizaje**

Validar qué archivos puede leer la aplicación y revisar periódicamente los permisos de scripts que se ejecutan con otras cuentas.

`LFI` · `FTP` · `Cron` · `Python`

</details>

## Hack The Box

`~/writeups/hackthebox` está vacío por ahora.

<details>
<summary>Desarrollo local</summary>

Las fichas se mantienen en [`Machines/catalog.json`](Machines/catalog.json). El código de la versión web está en [`site/`](site/). Para compilar y probar con Node.js 22 o posterior, ejecutá estos comandos.

```bash
npm ci
npm test
python3 -m http.server 8000 -d dist
```

El [workflow de GitHub Pages](.github/workflows/pages.yml) publica la versión web cuando los cambios llegan a `main`.

</details>
