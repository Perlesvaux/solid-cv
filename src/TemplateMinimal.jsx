import PropTypes from 'prop-types';
import {linkIcon} from './Lib.js'
import css from './TemplateMinimal.module.css'
//import css from './TemplateMinimal.module.css'

import email from './assets/email.svg'
import phone from './assets/phone.svg'

export default function TemplateMinimal({ getter }){

  return <section className={css.template}>
      <div className={getter.photo? css.header : css.headerNoPhoto} >
        {getter.photo && <img className={css.photo} src={getter.photo}/>}

        <div className={getter.photo? css.nameAndTitle : css.nameAndTitleNoPhoto}>
          <h1>{getter.name}</h1>
          {getter.title && <strong>{getter.title}</strong>}
        </div>

        <div className={css.acercaDeMi}>
          <article> <strong>Profile</strong> {getter.profile}</article>
        </div>
      </div>


    <h3>Contact</h3>
    <div className={css.mapping}>
      <article> <p> <img src={phone} /> Teléfono </p></article>
      <article> <p>  <a href={`tel:${getter.phone}`} target='_blank'>{getter.phone}</a> </p> </article>
    </div>

    <div className={css.mapping}>
      <article> <p> <img src={email} />e-mail</p> </article>
      <article> <p> <a href={`mailto:${getter.email}`} target='_blank'>{getter.email}</a></p> </article>
    </div>

    { 
      getter.links.map(({site, url}, indx) => <div key={indx} className={css.mapping}>
        <article><p> <img src={linkIcon(site)} /> {site}</p></article>
        <article> <p><a href={url} target='_blank'>{url}</a></p> </article>
      </div>)
    }



    {getter.experience.length>0 && <h3>Professional Experience</h3>}
    { 
      
      getter.experience.map(({when, where, what, desc}, indx) => <div key={indx} className={css.minMapping}>
        <article>
          <p><i>{what}</i> | <strong>{where}</strong> | {when}</p> 
        </article>
        <article>
          <p>• {desc}</p> 
        </article>
      </div>)
    }

    <h3>Technical Skills</h3>
    { 
      getter.skills.map(({icon, skill}, indx) => <div key={indx} className={css.skills}>
        <article> <p><img src={icon} />{skill}</p> </article>
      </div>)
    }


    <h3>Education, Licenses and Certifications</h3>
    { 
      getter.education.map(({institution, title, url}, indx) => <div key={indx} className={css.minMapping}>
        <article><p> {institution}: <a href={url} target='_blank'>{title}</a></p>  </article>
      </div>)
    }




    { getter.references && getter.references.length>0 && <h3>Referencias</h3>}
    <div  className={css.three}>
      { 
       getter.references &&  getter.references.map(({reference, contact}, indx) => 
          <article key={indx}>
            <p><strong>{reference}</strong></p> 
            <p>{contact}</p> 
          </article>
        )
      }
    </div>

    <div className={css.break}/>

  </section>

}



TemplateMinimal.propTypes ={
  getter: PropTypes.object.isRequired,
}


